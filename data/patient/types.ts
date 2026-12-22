export type PatientAppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Completed"
  | "Cancelled";

export type ConsultationMode = "In-Person" | "Online";
export type PatientPaymentMethod = "SSLCommerz" | "Stripe";
export type PatientPaymentStatus =
  | "Successful"
  | "Pending"
  | "Failed"
  | "Refunded";

export interface PatientProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface PatientDashboardStats {
  totalAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  totalAmountSpent: number;
}

export interface PatientAppointment {
  id: string;
  appointmentId: string;
  doctorName: string;
  doctorAvatarUrl: string;
  doctorSpecialization: string;
  hospitalName: string;
  date: string;
  time: string;
  mode: ConsultationMode;
  fee: number;
  status: PatientAppointmentStatus;
  notes?: string;
}

export interface PatientPayment {
  id: string;
  transactionId: string;
  appointmentId: string;
  doctorName: string;
  amount: number;
  currency: string;
  paymentMethod: PatientPaymentMethod;
  transactionDate: string;
  consultationDate: string;
  paymentStatus: PatientPaymentStatus;
}

export interface PaymentReceipt {
  receiptNumber: string;
  transactionId: string;
  patientName: string;
  doctorName: string;
  appointmentId: string;
  consultationDate: string;
  paymentDate: string;
  paymentMethod: PatientPaymentMethod;
  totalAmount: number;
  currency: string;
  paymentStatus: PatientPaymentStatus;
}
