import type {
  PatientAppointment,
  PatientAppointmentStatus,
  PatientPayment,
} from "@/data/patient";
import type { BookingData } from "./payments";
import { authFetch } from "./api-client";

export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export interface ApiPaymentRecord {
  _id: string;
  bookingId: string;
  bookingReference: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  doctorId: string;
  doctorName: string;
  amount: number;
  currency: "BDT";
  paymentMethod: "stripe" | "sslcommerz";
  paymentStatus: "paid";
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  paidAt: string;
  createdAt: string;
}

export function mapBookingToAppointment(
  b: BookingData
): PatientAppointment {
  let status: PatientAppointmentStatus = "Pending";
  if (b.bookingStatus === "cancelled" || b.bookingStatus === "expired") {
    status = "Cancelled";
  } else if (b.paymentStatus === "paid" || b.bookingStatus === "confirmed") {
    const aptDateTime = new Date(`${b.appointmentDate}T${b.endTime || "23:59"}`);
    status = aptDateTime < new Date() ? "Completed" : "Confirmed";
  }

  const mode = b.consultationType === "online" ? "Online" : "In-Person";

  return {
    id: b._id,
    appointmentId: b.bookingReference,
    doctorName: b.doctorName,
    doctorAvatarUrl: "",
    doctorSpecialization: b.specialty || "General Consultation",
    hospitalName:
      b.clinicName ||
      b.chamberAddress ||
      (mode === "Online" ? "Online Video Consultation" : "HealthHelp"),
    date: b.appointmentDate,
    time: b.startTime,
    mode,
    fee: b.consultationFee,
    status,
    notes:
      b.paymentStatus === "unpaid"
        ? b.bookingStatus === "expired"
          ? "Payment time expired"
          : "Payment pending"
        : "Payment confirmed",
  };
}

export function mapPaymentRecord(p: ApiPaymentRecord): PatientPayment {
  const paidDate = p.paidAt ? new Date(p.paidAt).toISOString().slice(0, 10) : "";
  return {
    id: p._id,
    transactionId:
      p.stripePaymentIntentId || p.stripeSessionId || p.bookingReference,
    appointmentId: p.bookingReference,
    doctorName: p.doctorName,
    amount: p.amount,
    currency: p.currency || "BDT",
    paymentMethod: p.paymentMethod === "sslcommerz" ? "SSLCommerz" : "Stripe",
    paymentStatus: "Successful",
    transactionDate: paidDate,
    consultationDate: paidDate,
  };
}

export async function fetchPatientBookings(
  patientId: string
): Promise<PatientAppointment[]> {
  const res = await authFetch(
    `${API_BASE}/api/v1/booking/my?patientId=${encodeURIComponent(patientId)}`,
    { cache: "no-store" }
  );
  const json = await res.json();
  if (!res.ok || !json?.success || !Array.isArray(json.data)) return [];
  return json.data.map(mapBookingToAppointment);
}

export async function fetchPatientPayments(
  patientId: string
): Promise<PatientPayment[]> {
  const res = await authFetch(
    `${API_BASE}/api/v1/payment/my?patientId=${encodeURIComponent(patientId)}`,
    { cache: "no-store" }
  );
  const json = await res.json();
  if (!res.ok || !json?.success || !Array.isArray(json.data)) return [];
  return json.data.map(mapPaymentRecord);
}
