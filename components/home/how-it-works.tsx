"use client"

import { motion } from "framer-motion"
import {
  CalendarClock,
  CreditCard,
  Stethoscope,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react"
import { WorkflowStepCard } from "@/components/home/workflow-step-card"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { EASE_OUT } from "@/lib/motion"

interface WorkflowStep {
  step: string
  title: string
  description: string
  icon: LucideIcon
}

const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Find Doctor",
    description:
      "Search verified specialists by department, hospital, or city to match your exact care needs.",
    icon: UserRoundSearch,
  },
  {
    step: "02",
    title: "Pick Slot",
    description:
      "Browse real-time chamber and online availability and choose a date and time that fits your schedule.",
    icon: CalendarClock,
  },
  {
    step: "03",
    title: "Instant Payment",
    description:
      "Confirm your booking in seconds with secure, transparent consultation fee checkout.",
    icon: CreditCard,
  },
  {
    step: "04",
    title: "Get Consultation",
    description:
      "Meet your specialist in-person or online and receive digital prescriptions and follow-up notes.",
    icon: Stethoscope,
  },
]

const HEADER_CLASS = "mx-auto max-w-2xl text-center"
const CONNECTOR_CLASS =
  "pointer-events-none absolute top-9 right-[12.5%] left-[12.5%] hidden h-0.5 origin-left rounded-full bg-gradient-to-r from-teal-200 via-cyan-400 to-teal-200 lg:block dark:from-teal-800 dark:via-cyan-500 dark:to-teal-800"

/** "How HealthHelp Works" — animated 4-step patient booking workflow below the Find Care CTA. */
export function HowItWorks() {
  const reduce = usePrefersReducedMotion()

  const heading = (
    <>
      <p className="pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
        Simple Process
      </p>
      <h2
        id="how-it-works-heading"
        className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-white"
      >
        How HealthHelp Works
      </h2>
      <p className="mt-3.5 text-sm leading-6 text-slate-600 sm:text-[15px] dark:text-slate-300">
        Book a verified specialist in four straightforward steps—from discovery
        to consultation.
      </p>
    </>
  )

  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-white py-16 sm:py-20 lg:scroll-mt-28 lg:py-24 dark:bg-slate-950"
    >
      {/* Soft teal wash adds depth behind the timeline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.08),transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(20,184,166,0.14),transparent_58%)]"
      />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {reduce ? (
          <header className={HEADER_CLASS}>{heading}</header>
        ) : (
          <motion.header
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
            className={HEADER_CLASS}
          >
            {heading}
          </motion.header>
        )}

        <div className="relative mt-12 lg:mt-16">
          {/* Connecting line across the 4 steps on desktop; draws in on scroll */}
          {reduce ? (
            <div aria-hidden="true" className={CONNECTOR_CLASS} />
          ) : (
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              whileInView={{ scaleX: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.05, ease: EASE_OUT, delay: 0.18 }}
              className={CONNECTOR_CLASS}
            />
          )}

          <ol
            role="list"
            className="relative grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-4 lg:gap-6"
          >
            {WORKFLOW_STEPS.map((item, index) => {
              const content = (
                <>
                  <WorkflowStepCard {...item} />

                  {/* Vertical connector between stacked steps on mobile */}
                  {index < WORKFLOW_STEPS.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-full left-1/2 h-10 w-px -translate-x-1/2 bg-gradient-to-b from-teal-300 to-teal-100 sm:hidden dark:from-teal-700 dark:to-teal-900"
                    />
                  ) : null}
                </>
              )

              return reduce ? (
                <li key={item.step} className="group relative flex">
                  {content}
                </li>
              ) : (
                <motion.li
                  key={item.step}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.55,
                    ease: EASE_OUT,
                    delay: 0.12 * index,
                  }}
                  className="group relative flex"
                >
                  {content}
                </motion.li>
              )
            })}
          </ol>
        </div>
      </div>
    </section>
  )
}
