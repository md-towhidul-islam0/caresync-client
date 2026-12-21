"use client";

import {
  CalendarClock,
  CreditCard,
  Stethoscope,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";

interface WorkflowStep {
  step: string;
  title: string;
  description: string;
  icon: LucideIcon;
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
];

/** "How HealthHelp Works" — 4-step patient booking workflow below the Find Care CTA. */
export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="relative scroll-mt-20 bg-white py-16 sm:py-20 lg:scroll-mt-28 lg:py-24 dark:bg-slate-950"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs">
            Simple Process
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-white"
          >
            How HealthHelp Works
          </h2>
          <p className="mt-3.5 text-sm leading-6 text-slate-600 sm:text-[15px] dark:text-slate-300">
            Book a verified specialist in four straightforward steps—from discovery to consultation.
          </p>
        </header>

        <div className="relative mt-12 lg:mt-16">
          {/* Connecting line across the 4 steps on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-teal-200 via-cyan-300 to-teal-200 lg:block"
          />

          <ol
            role="list"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6"
          >
            {WORKFLOW_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.step} className="group relative flex flex-col">
                  <div className="flex h-full flex-col items-center rounded-md bg-white p-6 text-center shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] transition-[transform,box-shadow] duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-[4px_10px_24px_rgba(15,23,42,0.12)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 dark:bg-slate-900 dark:ring-slate-800">
                    {/* Icon + Step Number Badge */}
                    <div className="relative mb-5 flex size-18 items-center justify-center rounded-full bg-[#edf8fa] text-teal-600 ring-4 ring-white transition-colors duration-300 group-hover:bg-teal-600 group-hover:text-white motion-reduce:transition-none dark:bg-slate-800 dark:text-teal-400 dark:ring-slate-900">
                      <Icon className="size-8" strokeWidth={1.75} aria-hidden="true" />
                      <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-blue-900 text-[11px] font-bold tracking-tight text-white shadow-sm ring-2 ring-white">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold tracking-tight text-blue-900 dark:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
