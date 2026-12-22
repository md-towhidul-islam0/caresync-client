import type {
  AdminDashboardStats,
  MonthlyRevenuePoint,
  TopSpecialty,
} from "./types";

// TODO: DATABASE INTEGRATION
// Collection: payments, users, appointments, doctors
// Expected Endpoint / Server Action: GET /api/admin/dashboard/stats
// Fields to fetch:
// - totalRevenue: MongoDB aggregation ($sum of Successful payments)
// - totalUsers: users.countDocuments()
// - activeAppointments: appointments.countDocuments({ status: { $in: ["confirmed", "in_progress"] } })
// - verifiedDoctors: doctors.countDocuments({ verificationStatus: "approved" })
export const MOCK_DASHBOARD_STATS: AdminDashboardStats = {
  totalRevenue: 1485600,
  revenueGrowthPercent: 14.8,
  totalUsers: 12480,
  userGrowthPercent: 9.2,
  activeAppointments: 342,
  appointmentsToday: 48,
  verifiedDoctors: 186,
  pendingApplications: 7,
};

// TODO: DATABASE INTEGRATION
// Collection: payments
// Expected Endpoint / Server Action: GET /api/admin/dashboard/revenue
// Fields to fetch: Monthly aggregation ($group by month/year) of Successful payments & appointment counts
export const MOCK_MONTHLY_REVENUE: MonthlyRevenuePoint[] = [
  { month: "Jul", revenue: 165000, appointments: 410 },
  { month: "Aug", revenue: 182000, appointments: 455 },
  { month: "Sep", revenue: 198500, appointments: 492 },
  { month: "Oct", revenue: 224000, appointments: 540 },
  { month: "Nov", revenue: 249100, appointments: 598 },
  { month: "Dec", revenue: 287000, appointments: 675 },
];

// TODO: DATABASE INTEGRATION
// Collection: doctors, appointments
// Expected Endpoint / Server Action: GET /api/admin/dashboard/top-specialties
// Fields to fetch: Aggregation joining doctors & appointments grouped by specialization
export const MOCK_TOP_SPECIALTIES: TopSpecialty[] = [
  {
    name: "Cardiology",
    doctorsCount: 34,
    appointmentsCount: 820,
    revenue: 410000,
    sharePercent: 28,
  },
  {
    name: "Dermatology",
    doctorsCount: 28,
    appointmentsCount: 645,
    revenue: 290250,
    sharePercent: 21,
  },
  {
    name: "Pediatrics",
    doctorsCount: 31,
    appointmentsCount: 590,
    revenue: 236000,
    sharePercent: 18,
  },
  {
    name: "Neurology",
    doctorsCount: 19,
    appointmentsCount: 410,
    revenue: 246000,
    sharePercent: 15,
  },
  {
    name: "Orthopedics",
    doctorsCount: 24,
    appointmentsCount: 385,
    revenue: 192500,
    sharePercent: 12,
  },
];

export function getAdminDashboardStats(): AdminDashboardStats {
  // TODO: DATABASE INTEGRATION — Replace with real API/DB call
  return MOCK_DASHBOARD_STATS;
}

export function getAdminMonthlyRevenue(): MonthlyRevenuePoint[] {
  // TODO: DATABASE INTEGRATION — Replace with real API/DB call
  return MOCK_MONTHLY_REVENUE;
}

export function getAdminTopSpecialties(): TopSpecialty[] {
  // TODO: DATABASE INTEGRATION — Replace with real API/DB call
  return MOCK_TOP_SPECIALTIES;
}
