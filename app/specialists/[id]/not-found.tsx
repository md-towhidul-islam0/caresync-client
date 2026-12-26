import Link from "next/link";
import { ArrowLeft, UserX } from "lucide-react";

export default function DoctorNotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-[#edf8fa] px-4 py-20 sm:px-6 dark:bg-slate-950">
      <div className="w-full max-w-lg rounded-2xl bg-white px-6 py-12 text-center shadow-[2px_8px_30px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.04] sm:px-10 dark:bg-slate-900 dark:ring-slate-800">
        <span
          aria-hidden="true"
          className="mx-auto flex size-14 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
        >
          <UserX className="size-7" strokeWidth={1.6} />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold tracking-tight text-blue-900 sm:text-3xl dark:text-sky-100">
          Doctor not found
        </h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
          This doctor&apos;s profile may have been moved or is no longer available. Browse our
          specialist directory to find another doctor.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/specialists"
            className="inline-flex h-11 items-center justify-center rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_12px_rgba(13,148,136,0.28)] transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
          >
            Browse All Specialists
          </Link>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-sky-100 dark:focus-visible:outline-sky-300"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
