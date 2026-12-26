"use client"

import { Info, MessageSquareQuote } from "lucide-react"
import { motion } from "framer-motion"
import { SectionMessage } from "@/components/home/section-message"
import { TestimonialSlider } from "@/components/home/testimonial-slider"
import { TrustMetricCard } from "@/components/home/trust-metric-card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { useApi } from "@/hooks/use-api"
import { EASE_OUT } from "@/lib/motion"
import type { TrustPayload } from "@/lib/trust"

const TRUST_URL = "/api/home/trust"

function PlusMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M9.2 2.2h5.6a1 1 0 0 1 1 1v5h5a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1h-5v5a1 1 0 0 1-1 1H9.2a1 1 0 0 1-1-1v-5h-5a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1h5v-5a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

function getDisclosure(hasDemoMetrics: boolean, hasDemoTestimonials: boolean) {
  if (hasDemoMetrics && hasDemoTestimonials) {
    return "Metrics and patient stories tagged Demo are illustrative placeholders, not real figures or patient records. Metrics tagged Live are calculated from HealthHelp's database."
  }
  if (hasDemoMetrics) {
    return "Metrics tagged Demo are illustrative placeholders, not real figures. Patient stories are sourced from HealthHelp's database."
  }
  if (hasDemoTestimonials) {
    return "Patient stories tagged Demo are illustrative sample stories, not real patient records. Metrics are calculated from HealthHelp's database."
  }
  return "All figures and patient stories shown are calculated from HealthHelp's database."
}

function TrustSkeleton() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">
        Loading trust metrics and patient feedback…
      </span>
      <div
        aria-hidden="true"
        className="animate-pulse motion-reduce:animate-none"
      >
        <div className="relative rounded-[1.75rem] bg-[#08376b] px-5 pt-6 pb-24 shadow-[0_28px_70px_-30px_rgba(8,55,107,0.65)] ring-1 ring-white/10 sm:px-8 sm:pt-8 sm:pb-28 lg:px-10 lg:pt-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="h-3 w-40 rounded bg-white/15" />
            <span className="h-3 w-52 rounded bg-white/10" />
          </div>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-7 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10 sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="size-10 rounded-full bg-white/10" />
                  <span className="h-4 w-12 rounded-full bg-white/10" />
                </div>
                <span className="mt-4 block h-2.5 w-24 rounded bg-white/10" />
                <span className="mt-2 block h-8 w-28 max-w-full rounded bg-white/15" />
                <span className="mt-2 block h-2.5 w-32 max-w-full rounded bg-white/10" />
              </div>
            ))}
          </div>
          <span className="mt-5 block h-11 w-full rounded-xl bg-white/[0.06] sm:mt-6" />
        </div>

        <div className="relative z-10 mx-auto -mt-10 w-[calc(100%-1rem)] max-w-5xl rounded-[1.5rem] bg-white p-5 shadow-[0_24px_60px_-24px_rgba(8,55,107,0.35)] ring-1 ring-slate-900/[0.05] sm:-mt-14 sm:w-[calc(100%-3rem)] sm:p-8 lg:p-10 dark:bg-slate-950 dark:ring-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <span className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
            <span className="h-5 w-36 rounded-full bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="mt-5 space-y-2.5">
            <span className="block h-4 w-full rounded bg-slate-100 dark:bg-slate-800" />
            <span className="block h-4 w-11/12 rounded bg-slate-100 dark:bg-slate-800" />
            <span className="block h-4 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
          </div>
          <div className="mt-6 flex items-center gap-3.5">
            <span className="size-12 rounded-full bg-slate-100 sm:size-14 dark:bg-slate-800" />
            <div className="space-y-2">
              <span className="block h-3 w-28 rounded bg-slate-100 dark:bg-slate-800" />
              <span className="block h-2.5 w-20 rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TrustContent({ data }: { data: TrustPayload }) {
  const { metrics, testimonials } = data
  const hasDemoMetrics = metrics.some((metric) => metric.source === "demo")
  const hasDemoTestimonials = testimonials.some(
    (testimonial) => testimonial.source === "demo"
  )

  return (
    <>
      {/* Trust Metrics Banner */}
      <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#08376b] px-5 pt-6 pb-24 shadow-[0_28px_70px_-30px_rgba(8,55,107,0.65)] ring-1 ring-white/10 sm:px-8 sm:pt-8 sm:pb-28 lg:px-10 lg:pt-9">
        {/* Layered glows + medical plus marks add depth to the navy banner */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(20,184,166,0.34),transparent_52%),radial-gradient(ellipse_at_bottom_right,rgba(37,99,235,0.38),transparent_55%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(rgba(255,255,255,0.9)_1px,transparent_1px)] [background-size:22px_22px] opacity-[0.14]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 text-white/[0.06]"
        >
          <PlusMark className="absolute -top-3 -right-2 size-24 rotate-12 sm:size-32" />
          <PlusMark className="absolute -bottom-5 left-[6%] hidden size-20 -rotate-12 sm:block" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.22em] text-teal-200 uppercase">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-teal-300 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-2 rounded-full bg-teal-300" />
            </span>
            HealthHelp in numbers
          </p>
          <ul
            aria-label="Content source key"
            className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-blue-100/80"
          >
            <li className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-teal-300"
              />
              Live from database
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-amber-300"
              />
              Demo placeholder
            </li>
          </ul>
        </div>

        {metrics.length > 0 ? (
          <dl className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:mt-7 lg:grid-cols-4">
            {metrics.map((metric, index) => (
              <TrustMetricCard key={metric.id} metric={metric} index={index} />
            ))}
          </dl>
        ) : (
          <p className="mt-6 rounded-xl bg-white/[0.06] p-5 text-sm text-blue-100/80 ring-1 ring-white/10">
            Platform metrics are being prepared and will appear here shortly.
          </p>
        )}

        <p className="mt-5 flex items-start gap-2.5 rounded-xl bg-white/[0.06] px-3.5 py-3 text-xs leading-5 text-blue-100/85 ring-1 ring-white/10 sm:mt-6 sm:px-4">
          <Info
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-teal-300"
          />
          <span>{getDisclosure(hasDemoMetrics, hasDemoTestimonials)}</span>
        </p>
      </div>

      {/* Animated Testimonial Slider */}
      {testimonials.length > 0 ? (
        <TestimonialSlider testimonials={testimonials} />
      ) : (
        <div className="relative z-10 mx-auto -mt-10 max-w-5xl sm:-mt-14">
          <SectionMessage
            tone="empty"
            icon={MessageSquareQuote}
            title="No patient testimonials yet"
            description="Patient stories will appear here as soon as real reviews are collected."
          />
        </div>
      )}
    </>
  )
}

/** "Trust Metrics & Patient Feedback" — live/demo metrics banner + Framer Motion testimonial slider. */
export function TrustMetrics() {
  const { state, retry } = useApi<TrustPayload>(TRUST_URL)
  const reduce = usePrefersReducedMotion()

  const heading = (
    <>
      <p className="pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
        Trusted Care
      </p>
      <h2
        id="trust-metrics-heading"
        className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-white"
      >
        Trust Metrics &amp; Patient Feedback
      </h2>
      <p className="mx-auto mt-3.5 max-w-xl text-sm leading-6 text-slate-600 sm:text-[15px] dark:text-slate-300">
        A transparent look at our growing care network and the experiences
        patients share.
      </p>
    </>
  )

  return (
    <section
      id="trust-metrics"
      aria-labelledby="trust-metrics-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#edf8fa] py-16 sm:py-20 lg:scroll-mt-28 lg:py-24 dark:bg-slate-900"
    >
      {/* Soft ambient glows matching the Specialties section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-cyan-100/60 blur-3xl dark:bg-cyan-500/10" />
        <div className="absolute -right-24 -bottom-28 size-96 rounded-full bg-teal-100/50 blur-3xl dark:bg-teal-500/10" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {reduce ? (
          <header className="mx-auto max-w-2xl text-center">{heading}</header>
        ) : (
          <motion.header
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className="mx-auto max-w-2xl text-center"
          >
            {heading}
          </motion.header>
        )}

        <div className="mt-10 lg:mt-12">
          {state.status === "loading" ? (
            <TrustSkeleton />
          ) : state.status === "error" ? (
            <SectionMessage
              tone="error"
              title="Unable to load trust metrics"
              description={state.message}
              onRetry={retry}
            />
          ) : (
            <TrustContent data={state.data} />
          )}
        </div>
      </div>
    </section>
  )
}
