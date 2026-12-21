"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Award,
  ChevronLeft,
  ChevronRight,
  Clock,
  Quote,
  ShieldCheck,
  Star,
} from "lucide-react";

interface TrustMetric {
  label: string;
  value: string;
  detail: string;
  icon: typeof Activity;
}

interface Testimonial {
  id: string;
  name: string;
  role: string;
  department: string;
  rating: number;
  quote: string;
  initials: string;
}

/** Clearly identified demo metrics until live platform analytics are connected. */
const DEMO_METRICS: TrustMetric[] = [
  {
    value: "10,000+",
    label: "Consultations",
    detail: "In-person & online visits",
    icon: Activity,
  },
  {
    value: "98.4%",
    label: "Satisfaction",
    detail: "Verified patient feedback",
    icon: Award,
  },
  {
    value: "150+",
    label: "Verified Specialists",
    detail: "BMDC-registered doctors",
    icon: ShieldCheck,
  },
  {
    value: "< 5 min",
    label: "Avg. Booking Time",
    detail: "Instant slot confirmation",
    icon: Clock,
  },
];

/** Clearly identified demo testimonials until patient review endpoints are connected. */
const DEMO_TESTIMONIALS: Testimonial[] = [
  {
    id: "demo-1",
    name: "Nusrat Jahan",
    role: "Cardiology Patient",
    department: "Cardiology",
    rating: 5,
    quote:
      "Finding a senior cardiologist and booking an evening chamber slot took less than three minutes. The confirmation and clinic directions were crystal clear.",
    initials: "NJ",
  },
  {
    id: "demo-2",
    name: "Tanvir Ahmed",
    role: "Parent & Patient",
    department: "Pediatrics",
    rating: 5,
    quote:
      "We needed a pediatric consultation urgently. HealthHelp showed real-time availability so we didn't have to wait in a crowded queue.",
    initials: "TA",
  },
  {
    id: "demo-3",
    name: "Farhana Rahman",
    role: "Dermatology Patient",
    department: "Dermatology",
    rating: 5,
    quote:
      "Transparent consultation fees, instant payment receipt, and a very attentive specialist. Everything felt organized and trustworthy.",
    initials: "FR",
  },
];

/** "Trust Metrics & Patient Feedback" — healthcare metrics banner + animated testimonial slider. */
export function TrustMetrics() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const total = DEMO_TESTIMONIALS.length;

  const goToNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const goToPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(goToNext, 6000);
    return () => clearInterval(timer);
  }, [isPaused, goToNext]);

  const active = DEMO_TESTIMONIALS[activeIndex];

  return (
    <section
      id="trust-metrics"
      aria-labelledby="trust-metrics-heading"
      className="relative isolate overflow-hidden bg-[#edf8fa] py-16 sm:py-20 lg:py-24 dark:bg-slate-900"
    >
      {/* Soft ambient glows matching the Specialties section */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -left-24 size-96 rounded-full bg-cyan-100/60 blur-3xl" />
        <div className="absolute -bottom-28 -right-24 size-96 rounded-full bg-teal-100/50 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs">
            Trusted Care
          </p>
          <h2
            id="trust-metrics-heading"
            className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-white"
          >
            Trust Metrics &amp; Patient Feedback
          </h2>
          <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            Sample platform metrics &amp; demo patient reviews
          </p>
        </header>

        {/* Trust Metrics Banner */}
        <div className="mt-10 rounded-md bg-[#08376b] p-6 shadow-[0_18px_40px_-15px_rgba(8,55,107,0.45)] sm:p-8 lg:mt-12 lg:p-10">
          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
            {DEMO_METRICS.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="flex items-start gap-4 rounded-sm bg-white/[0.06] p-4 ring-1 ring-white/10 transition-colors duration-200 hover:bg-white/[0.1]"
                >
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-teal-500/20 text-teal-300">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wider text-teal-300 uppercase">
                      {metric.label}
                    </dt>
                    <dd className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                      {metric.value}
                    </dd>
                    <p className="mt-0.5 text-xs text-blue-100/80">{metric.detail}</p>
                  </div>
                </div>
              );
            })}
          </dl>
        </div>

        {/* Animated Testimonial Slider */}
        <div
          className="mx-auto mt-10 max-w-3xl lg:mt-12"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="relative overflow-hidden rounded-md bg-white p-6 shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] sm:p-8 lg:p-10 dark:bg-slate-950 dark:ring-slate-800">
            <Quote
              aria-hidden="true"
              className="absolute top-6 right-6 size-10 text-teal-100 sm:size-12"
            />

            <div
              key={active.id}
              className="animate-in fade-in slide-in-from-right-2 duration-300 motion-reduce:animate-none"
            >
              {/* Star Rating */}
              <div
                className="flex items-center gap-1 text-amber-400"
                aria-label={`Rated ${active.rating} out of 5 stars`}
              >
                {Array.from({ length: active.rating }, (_, i) => (
                  <Star key={i} className="size-4 fill-current" aria-hidden="true" />
                ))}
                <span className="ml-2 rounded-full bg-[#edf8fa] px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                  Demo Review · {active.department}
                </span>
              </div>

              {/* Quote */}
              <blockquote className="mt-4 text-base leading-7 font-medium text-slate-700 sm:text-lg sm:leading-8 dark:text-slate-200">
                &ldquo;{active.quote}&rdquo;
              </blockquote>

              {/* Patient Info */}
              <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <div className="flex items-center gap-3.5">
                  <div
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-blue-900 text-sm font-bold text-white"
                  >
                    {active.initials}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-blue-900 dark:text-white">{active.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{active.role}</p>
                  </div>
                </div>

                {/* Navigation Controls */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goToPrev}
                    aria-label="Previous testimonial"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNext}
                    aria-label="Next testimonial"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Pagination Dots */}
            <div className="mt-5 flex justify-center gap-2" role="tablist" aria-label="Testimonials">
              {DEMO_TESTIMONIALS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Show testimonial from ${item.name}`}
                  onClick={() => setActiveIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === activeIndex
                      ? "w-6 bg-teal-600"
                      : "w-2 bg-slate-200 hover:bg-slate-300"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
