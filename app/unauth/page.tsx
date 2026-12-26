import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  LogIn,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Access Restricted | HealthHelp",
  description:
    "This dashboard isn't available for your current HealthHelp account. Sign in with the right role or return to the homepage.",
};

const ROLE_GUIDES: {
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Patients",
    description:
      "Book appointments, follow upcoming visits, and keep track of consultation payments.",
    icon: UserRound,
  },
  {
    title: "Doctors",
    description:
      "Manage your schedules, view patients, and submit verification details.",
    icon: Stethoscope,
  },
  {
    title: "Admins",
    description:
      "Review verification requests, users, doctors, and platform transactions.",
    icon: ShieldCheck,
  },
];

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
  );
}

export default function UnauthPage() {
  return (
    <main className="relative isolate flex flex-1 items-center overflow-hidden bg-[#edf8fa] py-16 sm:py-20 lg:py-24 dark:bg-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-cyan-100/60 blur-3xl dark:bg-cyan-500/10" />
        <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-teal-100/60 blur-3xl dark:bg-teal-500/10" />
        <PlusMark className="absolute top-14 left-[7%] hidden size-10 rotate-12 text-teal-600/10 sm:block dark:text-teal-400/10" />
        <PlusMark className="absolute top-1/2 right-[8%] hidden size-14 -rotate-12 text-blue-600/10 lg:block dark:text-sky-400/10" />
        <PlusMark className="absolute bottom-12 left-[18%] hidden size-7 rotate-6 text-teal-600/10 md:block dark:text-teal-400/10" />
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[1.75rem] bg-white px-6 py-10 text-center shadow-[0_28px_70px_-34px_rgba(13,148,136,0.4)] ring-1 ring-slate-900/[0.05] sm:px-10 sm:py-12 lg:px-14 dark:bg-slate-900 dark:shadow-[0_28px_70px_-34px_rgba(45,212,191,0.18)] dark:ring-slate-800">
          <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-linear-to-br from-teal-500 to-blue-600 text-white shadow-lg shadow-teal-600/25 dark:shadow-blue-500/20">
            <ShieldAlert className="size-8" strokeWidth={1.8} aria-hidden="true" />
          </span>

          <p className="mt-5 text-[11px] font-semibold tracking-[0.3em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
            Access restricted
          </p>
          <h1 className="mx-auto mt-3 max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance text-blue-900 sm:text-4xl lg:text-[2.6rem] dark:text-white">
            This dashboard isn&apos;t available for your account
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-[15px] sm:leading-7 dark:text-slate-300">
            The page you tried to open belongs to a different HealthHelp role, or
            you need to sign in first. Nothing was changed on your account — sign
            in with the right account type to continue.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/sign-in"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_12px_rgba(13,148,136,0.28)] transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 sm:w-auto dark:bg-teal-500 dark:shadow-teal-500/20 dark:hover:bg-teal-400 dark:focus-visible:outline-teal-300"
            >
              <LogIn className="size-4" aria-hidden="true" />
              Sign In
            </Link>
            <Link
              href="/"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:w-auto dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-sky-100 dark:focus-visible:outline-sky-300"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Home
            </Link>
          </div>

          <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
            Need help with your account?{" "}
            <Link
              href="/contact"
              className="rounded-sm font-semibold text-teal-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:text-teal-400 dark:focus-visible:outline-teal-300"
            >
              Contact support
            </Link>
          </p>

          <div className="mt-9 border-t border-slate-100 pt-8 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Which account do you need?
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              Each HealthHelp role has its own secure dashboard.
            </p>

            <ul role="list" className="mt-5 grid gap-3 text-left sm:grid-cols-3">
              {ROLE_GUIDES.map(({ title, description, icon: Icon }) => (
                <li
                  key={title}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/50"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                    {description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
