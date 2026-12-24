// Server-only data access — never import this module from client components.
import { cache } from "react";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import type { DoctorDetail, TopDoctor } from "@/lib/doctors";
import type { Specialty } from "@/lib/specialties";

// Collections live in the existing HealthHelp database.
// Run `npm run seed:catalog` (scripts/seed-catalog.mjs) to populate them.
const DOCTORS = "doctor";
const SPECIALTIES = "specialties";

// Only approved, non-suspended doctors are shown in the public catalog.
const publicDoctorMatch = { verificationStatus: "approved", isSuspended: { $ne: true } };

const specialtyLookup = {
  $lookup: {
    from: SPECIALTIES,
    localField: "specialtySlug",
    foreignField: "slug",
    as: "specialty",
  },
};

const doctorSummaryProjection = {
  _id: 0,
  id: { $toString: "$_id" },
  userId: { $ifNull: [{ $toString: "$userId" }, { $toString: "$_id" }] },
  name: 1,
  qualifications: 1,
  specialtySlug: 1,
  specialtyName: { $ifNull: [{ $arrayElemAt: ["$specialty.name", 0] }, "$specialtySlug"] },
  workplace: 1,
  workingArea: 1,
  image: { $ifNull: ["$image", null] },
  searchCount: { $ifNull: ["$searchCount", 0] },
};

/** Top searched doctors, sorted by how many times patients have searched for them. */
export async function getTopDoctors(limit = 4): Promise<TopDoctor[]> {
  const db = await getDb();

  return db
    .collection(DOCTORS)
    .aggregate<TopDoctor>([
      { $match: publicDoctorMatch },
      { $sort: { searchCount: -1, _id: 1 } },
      { $limit: limit },
      specialtyLookup,
      { $project: doctorSummaryProjection },
    ])
    .toArray();
}

/** All specialties with doctor counts aggregated live from the doctors collection. */
export async function getSpecialtiesWithCounts(): Promise<Specialty[]> {
  const db = await getDb();

  const [specialtyDocs, countRows] = await Promise.all([
    db
      .collection<Omit<Specialty, "doctorCount">>("specialties")
      .find({}, { projection: { _id: 0, slug: 1, name: 1, description: 1, icon: 1 } })
      .sort({ order: 1, name: 1 })
      .toArray(),
    db
      .collection(DOCTORS)
      .aggregate<{ _id: string; count: number }>([
        { $match: publicDoctorMatch },
        { $group: { _id: "$specialtySlug", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const countsBySlug = new Map(countRows.map(({ _id, count }) => [_id, count]));

  return specialtyDocs.map(({ slug, name, description, icon }) => ({
    slug,
    name,
    description,
    icon,
    doctorCount: countsBySlug.get(slug) ?? 0,
  }));
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export type DoctorSearchOptions = {
  query?: string;
  specialtySlug?: string;
  page?: number;
  pageSize?: number;
};

export type DoctorSearchResult = {
  doctors: TopDoctor[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

/** Paginated public doctor search used by the /specialists listing page. */
export async function searchDoctors({
  query = "",
  specialtySlug = "",
  page = 1,
  pageSize = 12,
}: DoctorSearchOptions = {}): Promise<DoctorSearchResult> {
  const db = await getDb();
  const safePageSize = Math.min(Math.max(Math.trunc(pageSize) || 12, 1), 24);
  const requestedPage = Math.max(Math.trunc(page) || 1, 1);
  const trimmedQuery = query.trim().slice(0, 80);

  const match: Record<string, unknown> = { ...publicDoctorMatch };
  if (specialtySlug) match.specialtySlug = specialtySlug;
  if (trimmedQuery) {
    const pattern = new RegExp(escapeRegExp(trimmedQuery), "i");
    match.$or = [
      { name: pattern },
      { qualifications: pattern },
      { workplace: pattern },
      { workingArea: pattern },
      { specialtySlug: pattern },
    ];
  }

  const collection = db.collection(DOCTORS);
  const total = await collection.countDocuments(match);
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));
  const currentPage = Math.min(requestedPage, totalPages);

  if (total === 0) {
    return { doctors: [], total: 0, page: 1, pageSize: safePageSize, totalPages: 1 };
  }

  const doctors = await collection
    .aggregate<TopDoctor>([
      { $match: match },
      { $sort: { searchCount: -1, name: 1, _id: 1 } },
      { $skip: (currentPage - 1) * safePageSize },
      { $limit: safePageSize },
      specialtyLookup,
      { $project: doctorSummaryProjection },
    ])
    .toArray();

  return { doctors, total, page: currentPage, pageSize: safePageSize, totalPages };
}

/** Single public doctor profile. Cached per request so metadata and page share one query. */
export const getDoctorById = cache(async (id: string): Promise<DoctorDetail | null> => {
  if (!ObjectId.isValid(id)) return null;

  const db = await getDb();
  const [doctor] = await db
    .collection(DOCTORS)
    .aggregate<DoctorDetail>([
      { $match: { _id: new ObjectId(id), ...publicDoctorMatch } },
      specialtyLookup,
      {
        $project: {
          ...doctorSummaryProjection,
          specialtyIcon: { $ifNull: [{ $arrayElemAt: ["$specialty.icon", 0] }, ""] },
          bio: { $ifNull: ["$bio", ""] },
          experienceYears: { $ifNull: ["$experienceYears", 0] },
          consultationFee: { $ifNull: ["$consultationFee", 0] },
        },
      },
    ])
    .toArray();

  return doctor ?? null;
});
