import type { DoctorPatientQueueItem } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: appointments (joined with users & prescriptions)
// Expected Endpoint / Server Action: GET /api/doctor/patients
// Fields to fetch: _id, patientId, appointmentTime, appointmentDate, type, reason, status,
// consultationNotes, diagnosis, prescriptions
export const MOCK_DOCTOR_PATIENTS: DoctorPatientQueueItem[] = [
  {
    id: "apt-701",
    patientName: "Arafat Hossain",
    age: 34,
    gender: "Male",
    phone: "+880 1711-112233",
    appointmentTime: "09:00 AM",
    appointmentDate: "2026-12-22",
    type: "in_person",
    reason: "Recurring chest tightness and mild dizziness",
    status: "in_progress",
    consultationNotes: "BP 130/85 mmHg. ECG ordered.",
    diagnosis: "Mild Hypertension (under evaluation)",
    prescriptions: [
      {
        medication: "Amlodipine 5mg",
        dosage: "1 tablet once daily",
        duration: "14 days",
      },
    ],
  },
  {
    id: "apt-702",
    patientName: "Tasnim Akter",
    age: 27,
    gender: "Female",
    phone: "+880 1812-223344",
    appointmentTime: "10:00 AM",
    appointmentDate: "2026-12-22",
    type: "online",
    reason: "Seasonal allergy and persistent cough",
    status: "waiting",
    consultationNotes: "",
    diagnosis: "",
    prescriptions: [],
  },
  {
    id: "apt-703",
    patientName: "Mahbubur Rahman",
    age: 48,
    gender: "Male",
    phone: "+880 1913-445566",
    appointmentTime: "10:30 AM",
    appointmentDate: "2026-12-22",
    type: "in_person",
    reason: "Follow-up for blood sugar management",
    status: "waiting",
    consultationNotes: "",
    diagnosis: "",
    prescriptions: [],
  },
  {
    id: "apt-704",
    patientName: "Nusrat Sultana",
    age: 31,
    gender: "Female",
    phone: "+880 1614-556677",
    appointmentTime: "08:30 AM",
    appointmentDate: "2026-12-22",
    type: "online",
    reason: "Migraine headaches for 3 days",
    status: "completed",
    consultationNotes: "Advised hydration, screen breaks, and sleep hygiene.",
    diagnosis: "Tension / Migraine Headache",
    prescriptions: [
      {
        medication: "Naproxen 500mg",
        dosage: "1 tablet as needed (max 2/day)",
        duration: "5 days",
      },
    ],
  },
];

export function getDoctorPatients(): DoctorPatientQueueItem[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/doctor/patients
  return MOCK_DOCTOR_PATIENTS;
}
