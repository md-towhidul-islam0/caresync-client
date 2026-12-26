export type TrustSource = "live" | "demo"

export type TrustMetricId =
  "consultations" | "satisfaction" | "specialists" | "bookingTime"

export type TrustMetricIcon = "activity" | "award" | "shield" | "clock"

export interface TrustMetric {
  id: TrustMetricId
  label: string
  value: string
  detail: string
  icon: TrustMetricIcon
  source: TrustSource
}

export interface Testimonial {
  id: string
  name: string
  role: string
  department: string
  rating: number
  quote: string
  image: string | null
  initials: string
  source: TrustSource
}

export interface TrustPayload {
  metrics: TrustMetric[]
  testimonials: Testimonial[]
  generatedAt: string
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "HH"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/**
 * Illustrative patient stories shown only when no real reviews are available.
 * Every entry is flagged with `source: "demo"` and labeled in the UI.
 */
export const DEMO_TESTIMONIALS: readonly Testimonial[] = [
  {
    id: "demo-nusrat-jahan",
    name: "Nusrat Jahan",
    role: "Cardiology Patient",
    department: "Cardiology",
    rating: 5,
    quote:
      "Finding a senior cardiologist and booking an evening chamber slot took less than three minutes. The confirmation and clinic directions were crystal clear.",
    image: "/testimonials/nusrat-jahan.png",
    initials: "NJ",
    source: "demo",
  },
  {
    id: "demo-tanvir-ahmed",
    name: "Tanvir Ahmed",
    role: "Parent & Patient",
    department: "Pediatrics",
    rating: 5,
    quote:
      "We needed a pediatric consultation urgently. HealthHelp showed real-time availability so we didn't have to wait in a crowded queue.",
    image: "/testimonials/tanvir-ahmed.png",
    initials: "TA",
    source: "demo",
  },
  {
    id: "demo-farhana-rahman",
    name: "Farhana Rahman",
    role: "Dermatology Patient",
    department: "Dermatology",
    rating: 5,
    quote:
      "Transparent consultation fees, instant payment receipt, and a very attentive specialist. Everything felt organized and trustworthy.",
    image: "/testimonials/farhana-rahman.png",
    initials: "FR",
    source: "demo",
  },
  {
    id: "demo-mahmudul-hasan",
    name: "Mahmudul Hasan",
    role: "Medicine Patient",
    department: "Medicine",
    rating: 4,
    quote:
      "I booked a same-day medicine consultation and paid securely in under two minutes. The digital prescription arrived right after the visit.",
    image: "/testimonials/mahmudul-hasan.png",
    initials: "MH",
    source: "demo",
  },
  {
    id: "demo-sadia-islam",
    name: "Sadia Islam",
    role: "Gynecology Patient",
    department: "Gynecology",
    rating: 5,
    quote:
      "Living outside Dhaka, an online appointment saved me a full day of travel. The doctor listened carefully and explained every step of my treatment.",
    image: "/testimonials/sadia-islam.png",
    initials: "SI",
    source: "demo",
  },
]
