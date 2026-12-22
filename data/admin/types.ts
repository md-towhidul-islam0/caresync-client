export type VerificationStatus = "pending" | "approved" | "rejected";
export type AccountStatus = "active" | "suspended";
export type UserRole = "patient" | "doctor" | "admin";
export type PaymentMethod = "SSLCommerz" | "Stripe";
export type PaymentStatus = "Successful" | "Pending" | "Failed" | "Refunded";

export interface AdminDashboardStats {
  totalRevenue: number;
  revenueGrowthPercent: number;
  totalUsers: number;
  userGrowthPercent: number;
  activeAppointments: number;
  appointmentsToday: number;
  verifiedDoctors: number;
  pendingApplications: number;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  appointments: number;
}

export interface TopSpecialty {
  name: string;
  doctorsCount: number;
  appointmentsCount: number;
  revenue: number;
  sharePercent: number;
}

export interface AdminDoctorRecord {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  phone: string;
  specialization: string;
  qualifications: string;
  licenseNumber: string;
  documents: {
    title: string;
    type: "license" | "certificate" | "id";
    url: string;
  }[];
  applicationDate: string;
  verificationStatus: VerificationStatus;
  isSpecialistVerified: boolean;
  accountStatus: AccountStatus;
  consultationFee: number;
  location: string;
}

export interface AdminUserRecord {
  id: string;
  name: string;
  avatarUrl: string;
  email: string;
  phone: string;
  role: UserRole;
  registrationDate: string;
  accountStatus: AccountStatus;
  lastActive: string;
  appointmentsCount: number;
}

export interface AdminTransactionRecord {
  id: string;
  transactionId: string;
  patient: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  appointment: {
    id: string;
    doctorName: string;
    specialty: string;
    scheduledDate: string;
  };
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionDate: string;
  gatewayReference: string;
}
