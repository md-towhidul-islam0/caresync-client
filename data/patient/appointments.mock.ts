import type { PatientAppointment } from "./types";

// TODO: DATABASE INTEGRATION
// Collections: appointments, doctors
// Expected Endpoint / Server Action: GET /api/patient/appointments
// Authorization: Filter by authenticated session user ID (patientId === session.user.id).
export const MOCK_PATIENT_APPOINTMENTS: PatientAppointment[] = [
  {
    id: "p-apt-1",
    appointmentId: "APT-2026-4012",
    doctorName: "Dr. Farhana Rahman",
    doctorAvatarUrl: "/images/doctors/doctor-1.jpg",
    doctorSpecialization: "Cardiology",
    hospitalName: "HealthHelp Heart Center, Dhaka",
    date: "2026-12-26",
    time: "10:30 AM",
    mode: "In-Person",
    fee: 1200,
    status: "Pending",
    notes: "Bring previous ECG report.",
  },
  {
    id: "p-apt-2",
    appointmentId: "APT-2026-4009",
    doctorName: "Dr. Nusrat Jahan",
    doctorAvatarUrl: "/images/doctors/doctor-3.jpg",
    doctorSpecialization: "Dermatology",
    hospitalName: "HealthHelp Telehealth",
    date: "2026-12-24",
    time: "04:00 PM",
    mode: "Online",
    fee: 1000,
    status: "Confirmed",
    notes: "Video link will be active 10 minutes before slot.",
  },
  {
    id: "p-apt-3",
    appointmentId: "APT-2026-3984",
    doctorName: "Dr. Mahmudul Hasan",
    doctorAvatarUrl: "/images/doctors/doctor-4.jpg",
    doctorSpecialization: "Pediatrics",
    hospitalName: "City Care Clinic, Sylhet",
    date: "2026-12-12",
    time: "11:00 AM",
    mode: "In-Person",
    fee: 900,
    status: "Completed",
    notes: "Routine follow-up completed.",
  },
  {
    id: "p-apt-4",
    appointmentId: "APT-2026-3921",
    doctorName: "Dr. Kamrul Ahsan",
    doctorAvatarUrl: "/images/doctors/doctor-5.jpg",
    doctorSpecialization: "Orthopedics",
    hospitalName: "HealthHelp Ortho Care",
    date: "2026-11-29",
    time: "06:00 PM",
    mode: "In-Person",
    fee: 1100,
    status: "Cancelled",
    notes: "Cancelled by patient.",
  },
];

export function getPatientAppointments(): PatientAppointment[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/patient/appointments
  return MOCK_PATIENT_APPOINTMENTS;
}

export function getPatientAppointmentById(
  id: string
): PatientAppointment | undefined {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/patient/appointments/[id]
  return MOCK_PATIENT_APPOINTMENTS.find(
    (a) => a.id === id || a.appointmentId === id
  );
}

// TODO: DATABASE INTEGRATION
// Collection: appointments
// Expected Endpoint / Server Action: PATCH /api/patient/appointments/[id]/cancel
// Backend Validation: Verify ownership (patientId === session.user.id) and status === "Pending".
export function cancelPatientAppointment(
  list: PatientAppointment[],
  id: string
): PatientAppointment[] {
  return list.map((apt) =>
    apt.id === id && apt.status === "Pending"
      ? { ...apt, status: "Cancelled" }
      : apt
  );
}
