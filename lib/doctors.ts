// Client-safe doctor shapes shared by the API routes, home page sections and profile page.

export type TopDoctor = {
  id: string;
  name: string;
  qualifications: string;
  specialtySlug: string;
  specialtyName: string;
  workplace: string;
  workingArea: string;
  image: string | null;
  searchCount: number;
};

export type DoctorDetail = TopDoctor & {
  specialtyIcon: string;
  bio: string;
  experienceYears: number;
  consultationFee: number;
};

import type { AdminDoctorRecord } from "@/data/admin/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

function mapDoctorToAdminRecord(doc: Record<string, unknown>): AdminDoctorRecord {
  const verificationStatus =
    doc.verificationStatus === "approved" ||
    doc.verificationStatus === "rejected" ||
    doc.verificationStatus === "pending"
      ? doc.verificationStatus
      : "pending";

  const accountStatus =
    doc.accountStatus === "suspended" || doc.isSuspended === true
      ? "suspended"
      : "active";

  return {
    id: String(doc._id ?? doc.id ?? ""),
    name: String(doc.name ?? ""),
    avatarUrl: String(doc.avatarUrl ?? doc.image ?? ""),
    email: String(doc.email ?? ""),
    phone: String(doc.phone ?? ""),
    specialization: String(
      doc.specialization ?? doc.specialtyName ?? doc.specialtySlug ?? ""
    ),
    qualifications: String(doc.qualifications ?? ""),
    licenseNumber: String(doc.licenseNumber ?? ""),
    documents: Array.isArray(doc.documents)
      ? (doc.documents as AdminDoctorRecord["documents"])
      : [],
    applicationDate: String(
      doc.applicationDate ??
        (doc.createdAt ? String(doc.createdAt).slice(0, 10) : "")
    ),
    verificationStatus,
    isSpecialistVerified: Boolean(doc.isSpecialistVerified),
    accountStatus,
    consultationFee: Number(doc.consultationFee ?? 0),
    location: String(doc.location ?? doc.workingArea ?? doc.workplace ?? ""),
  };
}

/** Fetches all doctors from the backend `/api/v1/doctor` endpoint. */
export async function fetchAdminDoctors(
  signal?: AbortSignal
): Promise<AdminDoctorRecord[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/doctor`, {
    signal,
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch doctors (${response.status})`);
  }

  const payload: unknown = await response.json();
  const data = Array.isArray(payload)
    ? payload
    : payload && typeof payload === "object" && "data" in payload && Array.isArray((payload as { data: unknown }).data)
      ? (payload as { data: unknown[] }).data
      : [];

  return data.map((item) =>
    mapDoctorToAdminRecord((item ?? {}) as Record<string, unknown>)
  );
}
