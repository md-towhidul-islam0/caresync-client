import type { PatientDashboardStats, PatientProfile } from "./types";
import { MOCK_PATIENT_APPOINTMENTS } from "./appointments.mock";
import { MOCK_PATIENT_PAYMENTS } from "./payments.mock";

// TODO: DATABASE INTEGRATION
// Collection: users
// Expected Endpoint / Server Action: GET /api/patient/profile
// Authorization: Derive patient ID from authenticated session; never trust client-supplied ID.
export const MOCK_PATIENT_PROFILE: PatientProfile = {
  id: "usr-201",
  name: "Arafat Hossain",
  email: "arafat.hossain@example.com",
  phone: "+880 1711-112233",
};

// TODO: DATABASE INTEGRATION
// Collections: appointments, payments
// Expected Endpoint / Server Action: GET /api/patient/dashboard/stats
// Fields to fetch: Appointment counts by status & sum of Successful payments for authenticated patient
export function getPatientDashboardStats(): PatientDashboardStats {
  const totalAppointments = MOCK_PATIENT_APPOINTMENTS.length;
  const upcomingAppointments = MOCK_PATIENT_APPOINTMENTS.filter(
    (a) => a.status === "Pending" || a.status === "Confirmed"
  ).length;
  const completedAppointments = MOCK_PATIENT_APPOINTMENTS.filter(
    (a) => a.status === "Completed"
  ).length;
  const cancelledAppointments = MOCK_PATIENT_APPOINTMENTS.filter(
    (a) => a.status === "Cancelled"
  ).length;
  const totalAmountSpent = MOCK_PATIENT_PAYMENTS.filter(
    (p) => p.paymentStatus === "Successful"
  ).reduce((sum, p) => sum + p.amount, 0);

  return {
    totalAppointments,
    upcomingAppointments,
    completedAppointments,
    cancelledAppointments,
    totalAmountSpent,
  };
}
