import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

export type AppointmentStatus =
  | "waiting"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface PrescriptionItem {
  medication: string;
  dosage: string;
  duration: string;
}

export interface DoctorPatientQueueItem {
  id: string;
  patientName: string;
  patientEmail?: string;
  patientPhone?: string;
  age: number | string;
  gender: string;
  appointmentTime: string;
  type: "in_person" | "online";
  reason: string;
  status: AppointmentStatus;
  diagnosis: string;
  consultationNotes: string;
  prescriptions: PrescriptionItem[];
}

export interface DoctorSlotItem {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  type: "in_person" | "online" | "both";
  isAvailable: boolean;
}

export interface DoctorOverviewStats {
  todayAppointments: number;
  pendingQueue: number;
  completedThisMonth: number;
  averageRating: number;
  totalReviews: number;
  monthlyEarnings: number;
}

export interface MonthlySeriesPoint {
  month: string;
  earnings: number;
  consultations: number;
}

export interface DoctorAnalyticsData {
  totalEarningsYTD: number;
  inPersonCount: number;
  onlineCount: number;
  completionRate: number;
  monthlySeries: MonthlySeriesPoint[];
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function mapBookingStatus(doc: Record<string, unknown>): AppointmentStatus {
  const cs = doc.consultationStatus as string | undefined;
  if (
    cs === "waiting" ||
    cs === "in_progress" ||
    cs === "completed" ||
    cs === "cancelled"
  ) {
    return cs;
  }
  if (doc.bookingStatus === "cancelled") {
    return "cancelled";
  }
  return "waiting";
}

/**
 * Returns the booking IDs that have a successful payment record for this
 * doctor. Unpaid bookings (created by clicking "Book Appointment" but never
 * paid) have no entry in the `payment` collection and are therefore excluded
 * from every doctor dashboard statistic and patient list.
 */
async function getPaidBookingObjectIds(
  doctorId: string
): Promise<ObjectId[]> {
  const db = await getDb();
  const paymentDocs = await db
    .collection("payment")
    .find({
      doctorId,
      paymentStatus: "paid",
      patientId: { $ne: doctorId },
    })
    .project<{ bookingId?: unknown }>({ bookingId: 1 })
    .toArray();

  const ids = new Map<string, ObjectId>();
  for (const payment of paymentDocs) {
    const raw = payment.bookingId;
    const id =
      raw instanceof ObjectId
        ? raw.toHexString()
        : typeof raw === "string"
          ? raw
          : "";
    if (id && ObjectId.isValid(id)) {
      ids.set(id, new ObjectId(id));
    }
  }
  return [...ids.values()];
}

export async function getDoctorOverviewStats(
  doctorId: string
): Promise<DoctorOverviewStats> {
  const db = await getDb();
  const bookingsCol = db.collection("booking");
  const paymentsCol = db.collection("payment");
  const reviewsCol = db.collection("reviews");

  const today = getTodayDateString();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const paidBookingIds = await getPaidBookingObjectIds(doctorId);

  const [bookings, monthlyPayments, reviews] = await Promise.all([
    bookingsCol
      .find({
        _id: { $in: paidBookingIds },
        doctorId,
        paymentStatus: "paid",
        bookingStatus: { $ne: "expired" },
      })
      .toArray(),
    paymentsCol
      .find({
        doctorId,
        paymentStatus: "paid",
        paidAt: { $gte: startOfMonth },
      })
      .toArray(),
    reviewsCol.find({ doctorId }).toArray(),
  ]);

  let todayAppointments = 0;
  let pendingQueue = 0;
  let completedThisMonth = 0;

  for (const b of bookings) {
    const status = mapBookingStatus(b);
    const apptDate = typeof b.appointmentDate === "string" ? b.appointmentDate : "";

    if (apptDate === today && status !== "cancelled") {
      todayAppointments += 1;
    }
    if (status === "waiting" || status === "in_progress") {
      pendingQueue += 1;
    }
    if (status === "completed" && apptDate.startsWith(monthPrefix)) {
      completedThisMonth += 1;
    }
  }

  const monthlyEarnings = monthlyPayments.reduce(
    (sum, p) => sum + (typeof p.amount === "number" ? p.amount : 0),
    0
  );

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? Number(
          (
            reviews.reduce(
              (sum, r) => sum + (typeof r.rating === "number" ? r.rating : 0),
              0
            ) / totalReviews
          ).toFixed(1)
        )
      : 0;

  return {
    todayAppointments,
    pendingQueue,
    completedThisMonth,
    averageRating,
    totalReviews,
    monthlyEarnings,
  };
}

export async function getDoctorPatients(
  doctorId: string
): Promise<DoctorPatientQueueItem[]> {
  const db = await getDb();
  const bookingsCol = db.collection("booking");

  const paidBookingIds = await getPaidBookingObjectIds(doctorId);
  if (paidBookingIds.length === 0) {
    return [];
  }

  const docs = await bookingsCol
    .find({
      _id: { $in: paidBookingIds },
      doctorId,
      paymentStatus: "paid",
      bookingStatus: { $ne: "expired" },
    })
    .sort({ appointmentDate: -1, startTime: 1, createdAt: -1 })
    .toArray();

  return docs.map((doc) => ({
    id: doc._id.toString(),
    patientName: (doc.patientName as string) || "Unknown Patient",
    patientEmail: doc.patientEmail as string | undefined,
    patientPhone: doc.patientPhone as string | undefined,
    age: (doc.age as number | string | undefined) ?? "N/A",
    gender: (doc.gender as string | undefined) ?? "N/A",
    appointmentTime: `${(doc.appointmentDate as string) || ""} · ${(doc.startTime as string) || ""}`.trim(),
    type: doc.consultationType === "online" ? "online" : "in_person",
    reason:
      (doc.reason as string) ||
      (doc.specialty as string) ||
      "General Consultation",
    status: mapBookingStatus(doc),
    diagnosis: (doc.diagnosis as string) || "",
    consultationNotes: (doc.consultationNotes as string) || "",
    prescriptions: Array.isArray(doc.prescriptions)
      ? (doc.prescriptions as PrescriptionItem[])
      : [],
  }));
}

export async function getDoctorSlots(
  doctorId: string
): Promise<DoctorSlotItem[]> {
  const db = await getDb();
  const scheduleCol = db.collection("schedule");

  const docs = await scheduleCol
    .find({ doctorId })
    .sort({ createdAt: -1 })
    .toArray();

  return docs.map((doc) => {
    const weekdays = Array.isArray(doc.weekdays)
      ? (doc.weekdays as string[]).join(", ")
      : "Scheduled";
    const rawType = doc.consultationType as string | undefined;
    const type: "in_person" | "online" | "both" =
      rawType === "online" || rawType === "both" ? rawType : "in_person";

    return {
      id: doc._id.toString(),
      date: weekdays,
      startTime: (doc.startTime as string) || "09:00",
      endTime: (doc.endTime as string) || "17:00",
      type,
      isAvailable: doc.isActive !== false,
    };
  });
}

export async function getDoctorAnalytics(
  doctorId: string
): Promise<DoctorAnalyticsData> {
  const db = await getDb();
  const bookingsCol = db.collection("booking");
  const paymentsCol = db.collection("payment");

  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const paidBookingIds = await getPaidBookingObjectIds(doctorId);

  const [bookings, payments] = await Promise.all([
    bookingsCol
      .find({
        _id: { $in: paidBookingIds },
        doctorId,
        paymentStatus: "paid",
        bookingStatus: { $ne: "expired" },
      })
      .toArray(),
    paymentsCol
      .find({
        doctorId,
        paymentStatus: "paid",
        paidAt: { $gte: startOfYear },
      })
      .toArray(),
  ]);

  const totalEarningsYTD = payments.reduce(
    (sum, p) => sum + (typeof p.amount === "number" ? p.amount : 0),
    0
  );

  let inPersonCount = 0;
  let onlineCount = 0;
  let completedCount = 0;
  let activeBookingsCount = 0;

  for (const b of bookings) {
    const status = mapBookingStatus(b);
    if (status !== "cancelled") {
      activeBookingsCount += 1;
      if (b.consultationType === "online") {
        onlineCount += 1;
      } else {
        inPersonCount += 1;
      }
      if (status === "completed") {
        completedCount += 1;
      }
    }
  }

  const completionRate =
    activeBookingsCount > 0
      ? Math.round((completedCount / activeBookingsCount) * 100)
      : 0;

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthlySeries: MonthlySeriesPoint[] = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth();
    const monthPrefix = `${y}-${String(m + 1).padStart(2, "0")}`;

    const monthEarnings = payments
      .filter((p) => {
        if (!p.paidAt) return false;
        const pd = new Date(p.paidAt as string | Date);
        return pd.getFullYear() === y && pd.getMonth() === m;
      })
      .reduce((sum, p) => sum + (typeof p.amount === "number" ? p.amount : 0), 0);

    const monthConsultations = bookings.filter((b) => {
      const apptDate =
        typeof b.appointmentDate === "string" ? b.appointmentDate : "";
      return (
        apptDate.startsWith(monthPrefix) && mapBookingStatus(b) !== "cancelled"
      );
    }).length;

    monthlySeries.push({
      month: monthNames[m],
      earnings: monthEarnings,
      consultations: monthConsultations,
    });
  }

  return {
    totalEarningsYTD,
    inPersonCount,
    onlineCount,
    completionRate,
    monthlySeries,
  };
}
