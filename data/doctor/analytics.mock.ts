import type { DoctorAnalyticsSummary } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: payments, appointments
// Expected Endpoint / Server Action: GET /api/doctor/analytics
// Fields to fetch: Monthly aggregation of doctor's completed consultations & net earnings
export const MOCK_DOCTOR_ANALYTICS: DoctorAnalyticsSummary = {
  totalEarningsYTD: 542000,
  inPersonCount: 312,
  onlineCount: 198,
  completionRate: 96.4,
  monthlySeries: [
    { month: "Jul", earnings: 72000, consultations: 60 },
    { month: "Aug", earnings: 78500, consultations: 65 },
    { month: "Sep", earnings: 84000, consultations: 70 },
    { month: "Oct", earnings: 91200, consultations: 76 },
    { month: "Nov", earnings: 96800, consultations: 81 },
    { month: "Dec", earnings: 103200, consultations: 86 },
  ],
};

export function getDoctorAnalytics(): DoctorAnalyticsSummary {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/doctor/analytics
  return MOCK_DOCTOR_ANALYTICS;
}
