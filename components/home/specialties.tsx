"use client";

import Link from "next/link";
import { Stethoscope } from "lucide-react";
import { SectionMessage } from "@/components/home/section-message";
import { SpecialtyCard } from "@/components/home/specialty-card";
import { useApi } from "@/hooks/use-api";
import { resolveSpecialtyIcons, type Specialty } from "@/lib/specialties";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const SPECIALTIES_URL = `${API_BASE_URL}/api/v1/doctor`;
const SKELETON_COUNT = 8;

const GRID_CLASS =
  "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:auto-rows-fr lg:grid-cols-4 lg:gap-6";

function SpecialtyCardSkeleton() {
  return (
    <div className="flex h-full min-h-[14.5rem] animate-pulse flex-col items-center rounded-xs bg-white px-5 py-8 shadow-[3px_5px_14px_rgba(15,23,42,0.08)] motion-reduce:animate-none lg:py-9 dark:bg-slate-900 dark:shadow-none">
      <span className="mb-5 block size-18 shrink-0 rounded-full bg-slate-100 dark:bg-slate-800" />
      <span className="block h-5 w-32 rounded bg-slate-100 dark:bg-slate-800" />
      <span className="mt-4 block h-3 w-full max-w-[15rem] rounded bg-slate-100 dark:bg-slate-800" />
      <span className="mt-2 block h-3 w-4/5 max-w-[12rem] rounded bg-slate-100 dark:bg-slate-800" />
    </div>
  );
}

function buildSpecialties(docs: Array<Record<string, unknown>>): Specialty[] {
  const grouped = docs.reduce((map, doc) => {
    const slug = String(doc.specialtySlug ?? doc.specialization ?? "general");
    const name = String(doc.specialtyName ?? doc.specialization ?? slug);
    const existing = map.get(slug);
    if (existing) {
      existing.doctorCount += 1;
    } else {
      map.set(slug, {
        slug,
        name,
        description: `Consult with verified ${name} specialists.`,
        // Keep the raw stored key here; icons are resolved together below so
        // unrecognized entries can be given distinct fallback glyphs.
        icon: typeof doc.specialtyIcon === "string" ? doc.specialtyIcon : "",
        doctorCount: 1,
      });
    }
    return map;
  }, new Map<string, Specialty>());

  const entries = Array.from(grouped.values());
  const icons = resolveSpecialtyIcons(entries);
  return entries.map((specialty, index) => ({ ...specialty, icon: icons[index] }));
}

/** "View Doctors by Specialties" — specialties and live doctor counts fetched from MongoDB via the API. */
export function Specialties() {
  const { state, retry } = useApi<Array<Record<string, unknown>>>(SPECIALTIES_URL);

  const specialties: Specialty[] =
    state.status === "success" ? buildSpecialties(state.data) : [];

  return (
    <section
      id="specialties"
      aria-labelledby="specialties-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#edf8fa] py-16 sm:py-20 lg:scroll-mt-28 lg:py-24 dark:bg-slate-900"
    >
      {/* Soft ambient glows keep the flat reference background feeling airy. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-cyan-100/60 blur-3xl dark:bg-cyan-500/10" />
        <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-teal-100/60 blur-3xl dark:bg-teal-500/10" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <h2
            id="specialties-heading"
            className="text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-white"
          >
            View Doctors by Specialties
          </h2>
          <p className="mt-3 pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
            Specialties
          </p>
        </header>

        <div className="mt-10 lg:mt-12">
          {state.status === "loading" ? (
            <div role="status" aria-live="polite">
              <span className="sr-only">Loading specialties…</span>
              <ul aria-hidden="true" className={GRID_CLASS}>
                {Array.from({ length: SKELETON_COUNT }, (_, index) => (
                  <li key={index} className="h-full">
                    <SpecialtyCardSkeleton />
                  </li>
                ))}
              </ul>
            </div>
          ) : state.status === "error" ? (
            <SectionMessage
              tone="error"
              title="Unable to load specialties"
              description={state.message}
              onRetry={retry}
            />
          ) : specialties.length === 0 ? (
            <SectionMessage
              tone="empty"
              icon={Stethoscope}
              title="No specialties to show yet"
              description="Specialties will appear here as soon as they are added to the catalog."
            />
          ) : (
            <>
              <ul role="list" className={GRID_CLASS}>
                {specialties.map((specialty) => (
                  <li key={specialty.slug} className="h-full">
                    <SpecialtyCard specialty={specialty} />
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex justify-center lg:mt-12">
                <Link
                  href="/specialists"
                  className="inline-flex h-11 items-center justify-center rounded-xs bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_10px_rgba(13,148,136,0.28)] transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-[2px_10px_20px_rgba(13,148,136,0.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-[15px]"
                >
                  View All
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
