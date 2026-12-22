import type { AdminUserRecord } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: users
// Expected Endpoint / Server Action: GET /api/admin/users
// Fields to fetch: _id, name, image, email, phone, role, createdAt, accountStatus, lastActive
export const MOCK_ADMIN_USERS: AdminUserRecord[] = [
  {
    id: "usr-201",
    name: "Arafat Hossain",
    avatarUrl: "",
    email: "arafat.hossain@example.com",
    phone: "+880 1711-112233",
    role: "patient",
    registrationDate: "2026-08-14",
    accountStatus: "active",
    lastActive: "2026-12-21",
    appointmentsCount: 6,
  },
  {
    id: "usr-202",
    name: "Tasnim Akter",
    avatarUrl: "",
    email: "tasnim.akter@example.com",
    phone: "+880 1812-223344",
    role: "patient",
    registrationDate: "2026-09-03",
    accountStatus: "active",
    lastActive: "2026-12-20",
    appointmentsCount: 3,
  },
  {
    id: "usr-203",
    name: "Dr. Nusrat Jahan",
    avatarUrl: "",
    email: "nusrat.jahan@healthhelp.demo",
    phone: "+880 1913-456789",
    role: "doctor",
    registrationDate: "2026-07-19",
    accountStatus: "active",
    lastActive: "2026-12-22",
    appointmentsCount: 142,
  },
  {
    id: "usr-204",
    name: "Rafiqul Islam",
    avatarUrl: "",
    email: "rafiqul.islam@example.com",
    phone: "+880 1614-334455",
    role: "patient",
    registrationDate: "2026-10-11",
    accountStatus: "suspended",
    lastActive: "2026-11-30",
    appointmentsCount: 1,
  },
  {
    id: "usr-205",
    name: "Dr. Mahmudul Hasan",
    avatarUrl: "",
    email: "mahmudul.hasan@healthhelp.demo",
    phone: "+880 1614-567890",
    role: "doctor",
    registrationDate: "2026-06-25",
    accountStatus: "active",
    lastActive: "2026-12-21",
    appointmentsCount: 98,
  },
  {
    id: "usr-206",
    name: "Sadia Afrin",
    avatarUrl: "",
    email: "sadia.afrin@healthhelp.demo",
    phone: "+880 1717-889900",
    role: "admin",
    registrationDate: "2026-05-01",
    accountStatus: "active",
    lastActive: "2026-12-22",
    appointmentsCount: 0,
  },
];

export function getAdminUsers(): AdminUserRecord[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/admin/users
  return MOCK_ADMIN_USERS;
}
