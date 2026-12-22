export type SlotType = "in_person" | "online";
export type AppointmentStatus =
  | "waiting"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface DoctorOverviewStats {
  todayAppointments: number;
  pendingQueue: number;
  completedThisMonth: number;
  monthlyEarnings: number;
  averageRating: number;
  totalReviews: number;
}

export interface DoctorSlot {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  type: SlotType;
  isAvailable: boolean;
  bookedBy?: string;
}

export interface PrescriptionItem {
  medication: string;
  dosage: string;
  duration: string;
}

export interface DoctorPatientQueueItem {
  id: string;
  patientName: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  appointmentTime: string;
  appointmentDate: string;
  type: SlotType;
  reason: string;
  status: AppointmentStatus;
  consultationNotes: string;
  diagnosis: string;
  prescriptions: PrescriptionItem[];
}

export interface MonthlyEarningsPoint {
  month: string;
  earnings: number;
  consultations: number;
}

export interface DoctorAnalyticsSummary {
  totalEarningsYTD: number;
  inPersonCount: number;
  onlineCount: number;
  completionRate: number;
  monthlySeries: MonthlyEarningsPoint[];
}
