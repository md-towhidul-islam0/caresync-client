import Link from "next/link";
import { SpecialtyGlyph, type Specialty } from "@/lib/specialties";

export function SpecialtyCard({ specialty }: { specialty: Specialty }) {
  const { name, slug, doctorCount, description, icon } = specialty;

  return (
    <Link
      href={`/specialists?specialty=${slug}`}
      className="group flex h-full flex-col items-center rounded-xs bg-white px-5 py-8 text-center shadow-[3px_5px_14px_rgba(15,23,42,0.12)] transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:bg-blue-900 hover:shadow-[4px_16px_30px_rgba(22,65,147,0.3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900 focus-visible:bg-blue-900 focus-visible:-translate-y-1.5 focus-visible:shadow-[4px_16px_30px_rgba(22,65,147,0.3)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0 sm:px-6 lg:px-5 lg:py-9 xl:px-6 dark:bg-slate-950 dark:ring-1 dark:ring-slate-800 dark:hover:bg-blue-900"
    >
      <span
        aria-hidden="true"
        className="mb-4 flex size-18 shrink-0 items-center justify-center rounded-full transition-colors duration-300 group-hover:bg-white/10 group-focus-visible:bg-white/10 lg:mb-5"
      >
        <SpecialtyGlyph
          icon={icon}
          strokeWidth={1.3}
          className="size-12 text-blue-700/80 transition-[color,scale] duration-300 group-hover:scale-105 group-hover:text-teal-300 group-focus-visible:scale-105 group-focus-visible:text-teal-300 dark:text-teal-400"
        />
      </span>

      <span className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5">
        <h3 className="text-lg font-bold tracking-tight text-teal-600 transition-colors duration-300 group-hover:text-teal-300 group-focus-visible:text-teal-300 xl:text-xl dark:text-teal-400">
          {name}
        </h3>
        <span
          title={`${doctorCount} doctors`}
          className="inline-flex h-6 min-w-8 items-center justify-center rounded-xs bg-slate-100 px-1.5 text-[13px] leading-none font-semibold text-slate-900 tabular-nums transition-colors duration-300 group-hover:bg-white group-hover:text-blue-900 group-focus-visible:bg-white group-focus-visible:text-blue-900 dark:bg-slate-800 dark:text-slate-100"
        >
          {doctorCount}
          <span className="sr-only"> doctors</span>
        </span>
      </span>

      <p className="mt-2.5 max-w-[17rem] text-sm leading-6 text-slate-600 transition-colors duration-300 group-hover:text-blue-50/95 group-focus-visible:text-blue-50/95 lg:text-[15px] lg:leading-[1.6] dark:text-slate-300">
        {description}
      </p>
    </Link>
  );
}
