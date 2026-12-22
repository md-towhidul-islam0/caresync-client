import type { PatientPayment, PaymentReceipt } from "./types";
import { MOCK_PATIENT_PROFILE } from "./patient.mock";

// TODO: DATABASE INTEGRATION
// Collections: payments, appointments, doctors
// Expected Endpoint / Server Action: GET /api/patient/payments
// Authorization: Filter by authenticated session user ID (patientId === session.user.id).
export const MOCK_PATIENT_PAYMENTS: PatientPayment[] = [
  {
    id: "p-pay-1",
    transactionId: "TXN-2026-9081",
    appointmentId: "APT-2026-4009",
    doctorName: "Dr. Nusrat Jahan",
    amount: 1000,
    currency: "BDT",
    paymentMethod: "SSLCommerz",
    transactionDate: "2026-12-22",
    consultationDate: "2026-12-24",
    paymentStatus: "Successful",
  },
  {
    id: "p-pay-2",
    transactionId: "TXN-2026-9065",
    appointmentId: "APT-2026-4012",
    doctorName: "Dr. Farhana Rahman",
    amount: 1200,
    currency: "BDT",
    paymentMethod: "Stripe",
    transactionDate: "2026-12-21",
    consultationDate: "2026-12-26",
    paymentStatus: "Pending",
  },
  {
    id: "p-pay-3",
    transactionId: "TXN-2026-8990",
    appointmentId: "APT-2026-3984",
    doctorName: "Dr. Mahmudul Hasan",
    amount: 900,
    currency: "BDT",
    paymentMethod: "SSLCommerz",
    transactionDate: "2026-12-11",
    consultationDate: "2026-12-12",
    paymentStatus: "Successful",
  },
  {
    id: "p-pay-4",
    transactionId: "TXN-2026-8842",
    appointmentId: "APT-2026-3921",
    doctorName: "Dr. Kamrul Ahsan",
    amount: 1100,
    currency: "BDT",
    paymentMethod: "Stripe",
    transactionDate: "2026-11-28",
    consultationDate: "2026-11-29",
    paymentStatus: "Refunded",
  },
];

export function getPatientPayments(): PatientPayment[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/patient/payments
  return MOCK_PATIENT_PAYMENTS;
}

export function getPatientPaymentById(
  id: string
): PatientPayment | undefined {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/patient/payments/[id]
  return MOCK_PATIENT_PAYMENTS.find(
    (p) => p.id === id || p.transactionId === id
  );
}

// TODO: DATABASE INTEGRATION
// Collection: payments, appointments, users
// Expected Endpoint / Server Action: GET /api/patient/payments/[id]/receipt
// Authorization: Restrict receipt generation to authenticated owner of the Successful transaction.
export function generatePaymentReceipt(
  payment: PatientPayment
): PaymentReceipt {
  return {
    receiptNumber: `RCP-${payment.transactionId.replace("TXN-", "")}`,
    transactionId: payment.transactionId,
    patientName: MOCK_PATIENT_PROFILE.name,
    doctorName: payment.doctorName,
    appointmentId: payment.appointmentId,
    consultationDate: payment.consultationDate,
    paymentDate: payment.transactionDate,
    paymentMethod: payment.paymentMethod,
    totalAmount: payment.amount,
    currency: payment.currency,
    paymentStatus: payment.paymentStatus,
  };
}
