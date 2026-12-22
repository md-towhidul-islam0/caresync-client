import type { DoctorOverviewStats } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: appointments, payments, reviews
// Expected Endpoint / Server Action: GET /api/doctor/dashboard/stats
// Fields to fetch: todayAppointments, pendingQueue, completedThisMonth, monthlyEarnings, averageRating
export const MOCK_DOCTOR_STATS: DoctorOverviewStats = {
  todayAppointments: 12,
  pendingQueue: 4,
  completedThisMonth: 86,
  monthlyEarnings: 103200,
  averageRating: 4.9,
  totalReviews: 142,
};

export function getDoctorOverviewStats(): DoctorOverviewStats {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/doctor/dashboard/stats
  return MOCK_DOCTOR_STATS;
}
