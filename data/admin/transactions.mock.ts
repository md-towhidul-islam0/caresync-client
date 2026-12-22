import type { AdminTransactionRecord } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: payments (joined with users & appointments)
// Expected Endpoint / Server Action: GET /api/admin/transactions
// Fields to fetch: transactionId, patient (userId -> name, email, phone),
// appointment (appointmentId -> doctorName, specialty, scheduledDate),
// amount, currency, paymentMethod, paymentStatus, createdAt, gatewayReference
export const MOCK_ADMIN_TRANSACTIONS: AdminTransactionRecord[] = [
  {
    id: "tx-301",
    transactionId: "TXN-2026-9081",
    patient: {
      id: "usr-201",
      name: "Arafat Hossain",
      email: "arafat.hossain@example.com",
      phone: "+880 1711-112233",
    },
    appointment: {
      id: "apt-501",
      doctorName: "Dr. Nusrat Jahan",
      specialty: "Dermatology",
      scheduledDate: "2026-12-23 10:30 AM",
    },
    amount: 1000,
    currency: "BDT",
    paymentMethod: "SSLCommerz",
    paymentStatus: "Successful",
    transactionDate: "2026-12-22",
    gatewayReference: "SSL-DEMO-88412",
  },
  {
    id: "tx-302",
    transactionId: "TXN-2026-9080",
    patient: {
      id: "usr-202",
      name: "Tasnim Akter",
      email: "tasnim.akter@example.com",
      phone: "+880 1812-223344",
    },
    appointment: {
      id: "apt-502",
      doctorName: "Dr. Mahmudul Hasan",
      specialty: "Pediatrics",
      scheduledDate: "2026-12-22 04:00 PM",
    },
    amount: 900,
    currency: "BDT",
    paymentMethod: "Stripe",
    paymentStatus: "Pending",
    transactionDate: "2026-12-22",
    gatewayReference: "pi_demo_3Qx912",
  },
  {
    id: "tx-303",
    transactionId: "TXN-2026-9079",
    patient: {
      id: "usr-204",
      name: "Rafiqul Islam",
      email: "rafiqul.islam@example.com",
      phone: "+880 1614-334455",
    },
    appointment: {
      id: "apt-503",
      doctorName: "Dr. Farhana Rahman",
      specialty: "Cardiology",
      scheduledDate: "2026-12-21 11:00 AM",
    },
    amount: 1200,
    currency: "BDT",
    paymentMethod: "SSLCommerz",
    paymentStatus: "Failed",
    transactionDate: "2026-12-21",
    gatewayReference: "SSL-DEMO-88390",
  },
  {
    id: "tx-304",
    transactionId: "TXN-2026-9078",
    patient: {
      id: "usr-201",
      name: "Arafat Hossain",
      email: "arafat.hossain@example.com",
      phone: "+880 1711-112233",
    },
    appointment: {
      id: "apt-504",
      doctorName: "Dr. Kamrul Ahsan",
      specialty: "Orthopedics",
      scheduledDate: "2026-12-19 06:00 PM",
    },
    amount: 1100,
    currency: "BDT",
    paymentMethod: "Stripe",
    paymentStatus: "Refunded",
    transactionDate: "2026-12-19",
    gatewayReference: "re_demo_7Kp201",
  },
  {
    id: "tx-305",
    transactionId: "TXN-2026-9077",
    patient: {
      id: "usr-202",
      name: "Tasnim Akter",
      email: "tasnim.akter@example.com",
      phone: "+880 1812-223344",
    },
    appointment: {
      id: "apt-505",
      doctorName: "Dr. Nusrat Jahan",
      specialty: "Dermatology",
      scheduledDate: "2026-12-18 02:30 PM",
    },
    amount: 1000,
    currency: "BDT",
    paymentMethod: "SSLCommerz",
    paymentStatus: "Successful",
    transactionDate: "2026-12-18",
    gatewayReference: "SSL-DEMO-88310",
  },
  {
    id: "tx-306",
    transactionId: "TXN-2026-9076",
    patient: {
      id: "usr-201",
      name: "Arafat Hossain",
      email: "arafat.hossain@example.com",
      phone: "+880 1711-112233",
    },
    appointment: {
      id: "apt-506",
      doctorName: "Dr. Mahmudul Hasan",
      specialty: "Pediatrics",
      scheduledDate: "2026-12-16 09:30 AM",
    },
    amount: 900,
    currency: "BDT",
    paymentMethod: "Stripe",
    paymentStatus: "Successful",
    transactionDate: "2026-12-16",
    gatewayReference: "pi_demo_3Qx701",
  },
];

export function getAdminTransactions(): AdminTransactionRecord[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/admin/transactions
  return MOCK_ADMIN_TRANSACTIONS;
}
