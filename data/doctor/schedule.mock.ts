import type { DoctorSlot } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: doctor_schedules (or doctors.slots)
// Expected Endpoint / Server Action: GET /api/doctor/schedule
// Fields to fetch: _id, doctorId, date, startTime, endTime, type, isAvailable, bookedBy
export const MOCK_DOCTOR_SLOTS: DoctorSlot[] = [
  {
    id: "slot-1",
    date: "2026-12-22",
    startTime: "09:00",
    endTime: "09:30",
    type: "in_person",
    isAvailable: false,
    bookedBy: "Arafat Hossain",
  },
  {
    id: "slot-2",
    date: "2026-12-22",
    startTime: "10:00",
    endTime: "10:30",
    type: "online",
    isAvailable: false,
    bookedBy: "Tasnim Akter",
  },
  {
    id: "slot-3",
    date: "2026-12-22",
    startTime: "11:00",
    endTime: "11:30",
    type: "in_person",
    isAvailable: true,
  },
  {
    id: "slot-4",
    date: "2026-12-23",
    startTime: "14:00",
    endTime: "14:30",
    type: "online",
    isAvailable: true,
  },
  {
    id: "slot-5",
    date: "2026-12-23",
    startTime: "15:00",
    endTime: "15:30",
    type: "in_person",
    isAvailable: true,
  },
];

export function getDoctorSlots(): DoctorSlot[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/doctor/schedule
  return MOCK_DOCTOR_SLOTS;
}
