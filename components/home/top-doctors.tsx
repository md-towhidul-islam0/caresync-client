"use client";

import { UserRoundSearch } from "lucide-react";
import { DoctorCard } from "@/components/home/doctor-card";
import { SectionMessage } from "@/components/home/section-message";
import { useApi } from "@/hooks/use-api";
import type { TopDoctor } from "@/lib/doctors";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const TOP_DOCTORS_URL = `${API_BASE_URL}/api/v1/doctor`;
const SKELETON_COUNT = 4;

const GRID_CLASS =
  "grid grid-cols-1 gap-5 md:auto-rows-fr md:grid-cols-2 md:gap-x-5 md:gap-y-6 lg:gap-x-6";

function DoctorCardSkeleton() {
  return (
    <div className="flex h-full animate-pulse items-center gap-4 rounded-md bg-white p-5 shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] motion-reduce:animate-none sm:gap-6 sm:p-6 dark:bg-slate-900 dark:shadow-none dark:ring-slate-800">
      <span className="size-24 shrink-0 rounded-full bg-slate-100 sm:size-[6.75rem] dark:bg-slate-800" />
      <div className="min-w-0 flex-1">
        <span className="block h-4 w-3/4 rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-2 block h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-5 block h-2.5 w-20 rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-1.5 block h-3 w-32 rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-3 block h-2.5 w-20 rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-1.5 block h-3 w-40 max-w-full rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-3 block h-2.5 w-24 rounded bg-slate-100 dark:bg-slate-800" />
        <span className="mt-1.5 block h-3 w-28 rounded bg-slate-100 dark:bg-slate-800" />
      </div>
    </div>
  );
}

/** "Top Searched Doctors" — the four most-searched doctors, fetched live from MongoDB via the API. */
export function TopDoctors() {
  const { state, retry } = useApi<TopDoctor[]>(TOP_DOCTORS_URL);

  return (
    <section
      id="top-doctors"
      aria-labelledby="top-doctors-heading"
      className="relative scroll-mt-20 bg-white py-16 sm:py-20 lg:scroll-mt-28 lg:py-24 dark:bg-slate-950"
    >
      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <h2
            id="top-doctors-heading"
            className="text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-white"
          >
            Top Searched Doctors
          </h2>
        </header>

        <div className="mt-10 lg:mt-12">
          {state.status === "loading" ? (
            <div role="status" aria-live="polite">
              <span className="sr-only">Loading top searched doctors…</span>
              <ul aria-hidden="true" className={GRID_CLASS}>
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <li key={index} className="h-full">
                    <DoctorCardSkeleton />
                  </li>
                ))}
              </ul>
            </div>
          ) : state.status === "error" ? (
            <SectionMessage
              tone="error"
              title="Unable to load top searched doctors"
              description={state.message}
              onRetry={retry}
            />
          ) : state.data.length === 0 ? (
            <SectionMessage
              tone="empty"
              icon={UserRoundSearch}
              title="No top doctors to show yet"
              description="Once patients start searching for doctors, the most searched specialists will appear here."
            />
          ) : (
            <ul role="list" className={GRID_CLASS}>
              {state.data.slice(0, 4).map((doctor, index) => {
                const doc = doctor as TopDoctor & { _id?: string };
                const id = doc.id || doc._id || String(index);
                return (
                  <li key={id} className="h-full">
                    <DoctorCard doctor={{ ...doc, id }} />
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
