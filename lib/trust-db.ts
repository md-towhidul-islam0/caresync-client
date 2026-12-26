import { getDb } from "@/lib/mongodb"
import {
  DEMO_TESTIMONIALS,
  getInitials,
  type Testimonial,
  type TrustMetric,
  type TrustPayload,
} from "@/lib/trust"

const MIN_LIVE_CONSULTATIONS = 10_000
const MAX_REVIEW_SAMPLE = 500

type RawDocument = Record<string, unknown>

function firstString(...values: unknown[]): string {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim()
  }
  return ""
}

function sanitizeReviewImage(value: unknown): string | null {
  const raw = firstString(value)
  if (!raw) return null
  if (raw.startsWith("/")) return raw
  try {
    const url = new URL(raw)
    // Matches the remote hostname allowed in next.config.ts.
    return url.protocol === "https:" && url.hostname === "i.ibb.co" ? raw : null
  } catch {
    return null
  }
}

function normalizeRating(value: unknown): number | null {
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric) || numeric <= 0) return null
  return Math.min(5, Math.max(1, Math.round(numeric * 10) / 10))
}

function extractQuote(doc: RawDocument): string {
  return firstString(doc.quote, doc.comment, doc.review, doc.feedback, doc.text)
}

function mapReviewToTestimonial(
  doc: RawDocument,
  index: number,
  source: Testimonial["source"]
): Testimonial | null {
  const quote = extractQuote(doc)
  const rating = normalizeRating(doc.rating ?? doc.stars ?? doc.score)
  if (quote.length < 12 || rating === null) return null

  const name =
    firstString(doc.patientName, doc.userName, doc.name, doc.author) ||
    "Verified Patient"
  const department =
    firstString(doc.specialty, doc.department, doc.specialtyName) ||
    "General Care"
  const role = firstString(doc.patientRole, doc.role) || `${department} Patient`

  return {
    id: `${source}-review-${String(doc._id ?? index)}`,
    name,
    role,
    department,
    rating,
    quote,
    image: sanitizeReviewImage(doc.patientImage ?? doc.image ?? doc.avatar),
    initials: getInitials(name),
    source,
  }
}

function formatConsultationMilestone(count: number): string {
  const milestone = Math.floor(count / 1000) * 1000
  return `${milestone.toLocaleString("en-US")}+`
}

function formatBookingTime(minutes: number): string {
  if (minutes < 1) return "< 1 min"
  return `${Math.max(1, Math.round(minutes))} min`
}

/**
 * Loads live platform metrics from MongoDB and falls back to clearly flagged
 * demo values wherever real data does not exist yet (e.g. no patient reviews).
 */
export async function getHomeTrustData(): Promise<TrustPayload> {
  const db = await getDb()

  const [
    paidConsultations,
    verifiedSpecialists,
    paidBookingTimings,
    reviewDocs,
  ] = await Promise.all([
    db.collection("booking").countDocuments({
      paymentStatus: "paid",
      bookingStatus: { $nin: ["cancelled", "expired"] },
    }),
    db.collection("doctor").countDocuments({
      verificationStatus: "approved",
      isSuspended: { $ne: true },
    }),
    db
      .collection("booking")
      .find(
        {
          paymentStatus: "paid",
          bookingStatus: { $nin: ["cancelled", "expired"] },
          createdAt: { $exists: true },
          paidAt: { $exists: true },
        },
        { projection: { createdAt: 1, paidAt: 1 } }
      )
      .limit(MAX_REVIEW_SAMPLE)
      .toArray(),
    db
      .collection("reviews")
      .find({ isDemo: { $ne: true } })
      .sort({ createdAt: -1 })
      .limit(MAX_REVIEW_SAMPLE)
      .toArray(),
  ])

  const bookingDurations = paidBookingTimings
    .map((doc) => {
      const created = new Date(doc.createdAt as string | Date).getTime()
      const paid = new Date(doc.paidAt as string | Date).getTime()
      return (paid - created) / 60_000
    })
    .filter(
      (minutes) =>
        Number.isFinite(minutes) && minutes >= 0 && minutes <= 24 * 60
    )

  const averageBookingMinutes =
    bookingDurations.length > 0
      ? bookingDurations.reduce((sum, minutes) => sum + minutes, 0) /
        bookingDurations.length
      : null

  const ratedReviews = reviewDocs
    .map((doc) => normalizeRating(doc.rating ?? doc.stars ?? doc.score))
    .filter((rating): rating is number => rating !== null)
  const satisfiedReviews = ratedReviews.filter((rating) => rating >= 4).length
  const satisfactionRate =
    ratedReviews.length > 0
      ? Number(((satisfiedReviews / ratedReviews.length) * 100).toFixed(1))
      : null

  const metrics: TrustMetric[] = [
    paidConsultations >= MIN_LIVE_CONSULTATIONS
      ? {
          id: "consultations",
          label: "Consultations",
          value: formatConsultationMilestone(paidConsultations),
          detail: "Confirmed paid consultations",
          icon: "activity",
          source: "live",
        }
      : {
          id: "consultations",
          label: "Consultations",
          value: "10,000+",
          detail: "Sample figure · not live data",
          icon: "activity",
          source: "demo",
        },
    satisfactionRate !== null
      ? {
          id: "satisfaction",
          label: "Satisfaction",
          value: `${satisfactionRate.toFixed(1)}%`,
          detail: `From ${ratedReviews.length} patient review${ratedReviews.length === 1 ? "" : "s"}`,
          icon: "award",
          source: "live",
        }
      : {
          id: "satisfaction",
          label: "Satisfaction",
          value: "98.4%",
          detail: "Sample figure · not live data",
          icon: "award",
          source: "demo",
        },
    verifiedSpecialists > 0
      ? {
          id: "specialists",
          label: "Verified Specialists",
          value: verifiedSpecialists.toLocaleString("en-US"),
          detail: "Approved & active doctors",
          icon: "shield",
          source: "live",
        }
      : {
          id: "specialists",
          label: "Verified Specialists",
          value: "150+",
          detail: "Sample figure · not live data",
          icon: "shield",
          source: "demo",
        },
    averageBookingMinutes !== null
      ? {
          id: "bookingTime",
          label: "Avg. Booking Time",
          value: formatBookingTime(averageBookingMinutes),
          detail: "From booking to payment",
          icon: "clock",
          source: "live",
        }
      : {
          id: "bookingTime",
          label: "Avg. Booking Time",
          value: "< 5 min",
          detail: "Sample figure · not live data",
          icon: "clock",
          source: "demo",
        },
  ]

  const liveTestimonials = reviewDocs
    .map((doc, index) => mapReviewToTestimonial(doc, index, "live"))
    .filter((item): item is Testimonial => item !== null)
    .slice(0, 8)

  const testimonials =
    liveTestimonials.length > 0
      ? liveTestimonials
      : DEMO_TESTIMONIALS.map((item) => ({ ...item }))

  return {
    metrics,
    testimonials,
    generatedAt: new Date().toISOString(),
  }
}
