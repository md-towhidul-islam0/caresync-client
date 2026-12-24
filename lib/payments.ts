export type PaymentMethod = "stripe" | "sslcommerz";
export type PaymentStatus = "unpaid" | "paid";
export type BookingStatus = "pending" | "confirmed" | "expired" | "cancelled";
export type ConsultationType = "in_person" | "online";

export interface BookingData {
  _id: string;
  bookingReference: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  scheduleId: string;
  clinicName: string;
  chamberAddress: string;
  consultationType: ConsultationType;
  appointmentDate: string;
  weekday: string;
  startTime: string;
  endTime: string;
  visitDuration: number;
  consultationFee: number;
  currency: "BDT";
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  paymentMethod: PaymentMethod;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  createdAt: string;
  expiresAt: string;
  paidAt?: string;
}

export interface PaymentProviderConfig {
  id: PaymentMethod;
  label: string;
  description: string;
  available: boolean;
  badge?: string;
}

export const PAYMENT_PROVIDERS: PaymentProviderConfig[] = [
  {
    id: "stripe",
    label: "Stripe",
    description: "Pay securely with credit or debit card via Stripe Checkout.",
    available: true,
  },
  {
    id: "sslcommerz",
    label: "SSLCommerz",
    description: "Local cards, bKash, Nagad, and mobile banking.",
    available: false,
    badge: "Coming Soon",
  },
];
