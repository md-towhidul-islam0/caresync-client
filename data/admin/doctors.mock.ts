import type { AdminDoctorRecord } from "./types";

// TODO: DATABASE INTEGRATION
// Collection: doctors
// Expected Endpoint / Server Action: GET /api/admin/doctors
// Fields to fetch: _id, name, avatarUrl, email, phone, specialization, qualifications,
// licenseNumber, documents (signed URLs from secure storage), applicationDate,
// verificationStatus, isSpecialistVerified, accountStatus, consultationFee, location
export const MOCK_ADMIN_DOCTORS: AdminDoctorRecord[] = [
  {
    id: "doc-101",
    name: "Dr. Farhana Rahman",
    avatarUrl: "/images/doctors/doctor-1.jpg",
    email: "farhana.rahman@healthhelp.demo",
    phone: "+880 1711-234567",
    specialization: "Cardiology",
    qualifications: "MBBS, FCPS (Cardiology), MD",
    licenseNumber: "BMDC-A-48291",
    documents: [
      {
        title: "BMDC Medical License",
        type: "license",
        url: "/docs/sample-bmdc-license.pdf",
      },
      {
        title: "FCPS Cardiology Certificate",
        type: "certificate",
        url: "/docs/sample-fcps-cert.pdf",
      },
    ],
    applicationDate: "2026-12-18",
    verificationStatus: "pending",
    isSpecialistVerified: false,
    accountStatus: "active",
    consultationFee: 1200,
    location: "Dhaka",
  },
  {
    id: "doc-102",
    name: "Dr. Tariqul Islam",
    avatarUrl: "/images/doctors/doctor-2.jpg",
    email: "tariqul.islam@healthhelp.demo",
    phone: "+880 1812-345678",
    specialization: "Neurology",
    qualifications: "MBBS, MD (Neurology)",
    licenseNumber: "BMDC-A-51904",
    documents: [
      {
        title: "BMDC Medical License",
        type: "license",
        url: "/docs/sample-bmdc-license.pdf",
      },
      {
        title: "MD Neurology Degree",
        type: "certificate",
        url: "/docs/sample-md-cert.pdf",
      },
    ],
    applicationDate: "2026-12-15",
    verificationStatus: "pending",
    isSpecialistVerified: false,
    accountStatus: "active",
    consultationFee: 1500,
    location: "Chattogram",
  },
  {
    id: "doc-103",
    name: "Dr. Nusrat Jahan",
    avatarUrl: "/images/doctors/doctor-3.jpg",
    email: "nusrat.jahan@healthhelp.demo",
    phone: "+880 1913-456789",
    specialization: "Dermatology",
    qualifications: "MBBS, DDV, FCPS (Dermatology)",
    licenseNumber: "BMDC-A-39412",
    documents: [
      {
        title: "BMDC Medical License",
        type: "license",
        url: "/docs/sample-bmdc-license.pdf",
      },
    ],
    applicationDate: "2026-11-28",
    verificationStatus: "approved",
    isSpecialistVerified: true,
    accountStatus: "active",
    consultationFee: 1000,
    location: "Dhaka",
  },
  {
    id: "doc-104",
    name: "Dr. Mahmudul Hasan",
    avatarUrl: "/images/doctors/doctor-4.jpg",
    email: "mahmudul.hasan@healthhelp.demo",
    phone: "+880 1614-567890",
    specialization: "Pediatrics",
    qualifications: "MBBS, DCH, FCPS (Pediatrics)",
    licenseNumber: "BMDC-A-44108",
    documents: [
      {
        title: "BMDC Medical License",
        type: "license",
        url: "/docs/sample-bmdc-license.pdf",
      },
    ],
    applicationDate: "2026-11-12",
    verificationStatus: "approved",
    isSpecialistVerified: true,
    accountStatus: "active",
    consultationFee: 900,
    location: "Sylhet",
  },
  {
    id: "doc-105",
    name: "Dr. Kamrul Ahsan",
    avatarUrl: "/images/doctors/doctor-5.jpg",
    email: "kamrul.ahsan@healthhelp.demo",
    phone: "+880 1515-678901",
    specialization: "Orthopedics",
    qualifications: "MBBS, MS (Ortho)",
    licenseNumber: "BMDC-A-33819",
    documents: [
      {
        title: "BMDC Medical License",
        type: "license",
        url: "/docs/sample-bmdc-license.pdf",
      },
    ],
    applicationDate: "2026-10-05",
    verificationStatus: "approved",
    isSpecialistVerified: false,
    accountStatus: "suspended",
    consultationFee: 1100,
    location: "Rajshahi",
  },
  {
    id: "doc-106",
    name: "Dr. Sabrina Chowdhury",
    avatarUrl: "/images/doctors/doctor-6.jpg",
    email: "sabrina.chowdhury@healthhelp.demo",
    phone: "+880 1716-789012",
    specialization: "Gynecology",
    qualifications: "MBBS, FCPS (Obs & Gynae)",
    licenseNumber: "BMDC-A-60211",
    documents: [
      {
        title: "BMDC Medical License",
        type: "license",
        url: "/docs/sample-bmdc-license.pdf",
      },
    ],
    applicationDate: "2026-12-10",
    verificationStatus: "rejected",
    isSpecialistVerified: false,
    accountStatus: "active",
    consultationFee: 1100,
    location: "Khulna",
  },
];

export function getAdminDoctors(): AdminDoctorRecord[] {
  // TODO: DATABASE INTEGRATION — Replace with GET /api/admin/doctors
  return MOCK_ADMIN_DOCTORS;
}
