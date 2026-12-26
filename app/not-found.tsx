import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Bot,
  Building2,
  LifeBuoy,
  SearchX,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Page Not Found | HealthHelp",
  description:
    "The page you're looking for couldn't be found. Return to the HealthHelp homepage, browse verified specialists, or contact our support team.",
};

const HELPFUL_LINKS: {
  title: string;
  description: string;
  href: string;
  icon: LucideIcon;
}[] = [
  {
    title: "Find Specialists",
    description: "Browse verified doctors by specialty and book a consultation.",
    href: "/specialists",
    icon: Stethoscope,
  },
  {
    title: "Departments",
    description: "Explore the medical departments available on HealthHelp.",
    href: "/departments",
    icon: Building2,
  },
  {
    title: "AI Health Assistant",
    description: "Get quick guidance on symptoms, care and next steps.",
    href: "/ai-health-assistant",
    icon: Bot,
  },
  {
    title: "Contact Support",
    description: "Reach our team if you still need help finding something.",
    href: "/contact",
    icon: LifeBuoy,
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

export default function NotFound() {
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
          <p
            aria-hidden="true"
            className="bg-linear-to-br from-teal-500 via-cyan-500 to-blue-600 bg-clip-text text-7xl leading-none font-black tracking-tight text-transparent select-none sm:text-8xl lg:text-9xl dark:from-teal-300 dark:via-cyan-300 dark:to-sky-400"
          >
            404
          </p>

          <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold tracking-[0.24em] text-teal-700 uppercase sm:text-xs dark:bg-teal-950/60 dark:text-teal-300">
            <SearchX className="size-3.5" aria-hidden="true" />
            Page not found
          </p>
          <h1 className="mx-auto mt-4 max-w-2xl text-3xl leading-tight font-extrabold tracking-tight text-balance text-blue-900 sm:text-4xl lg:text-[2.6rem] dark:text-white">
            We couldn&apos;t find that page
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-[15px] sm:leading-7 dark:text-slate-300">
            The page you&apos;re looking for may have been moved, renamed, or
            never existed. Check the address for typos, or use one of the links
            below to get back to your care.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_12px_rgba(13,148,136,0.28)] transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 sm:w-auto dark:bg-teal-500 dark:shadow-teal-500/20 dark:hover:bg-teal-400 dark:focus-visible:outline-teal-300"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              href="/specialists"
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:w-auto dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-sky-100 dark:focus-visible:outline-sky-300"
            >
              <Stethoscope className="size-4" aria-hidden="true" />
              Find a Specialist
            </Link>
          </div>

          <div className="mt-10 border-t border-slate-100 pt-8 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Looking for something else?
            </h2>
            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
              These popular destinations can help you get back on track.
            </p>

            <ul
              role="list"
              className="mt-6 grid gap-3 text-left sm:grid-cols-2 lg:grid-cols-4"
            >
              {HELPFUL_LINKS.map(({ title, description, href, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-colors hover:border-teal-300 hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-800 dark:bg-slate-950/50 dark:hover:border-teal-500/40 dark:hover:bg-slate-950 dark:focus-visible:outline-teal-300"
                  >
                    <span className="flex size-9 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950/60 dark:text-teal-300 dark:group-hover:bg-teal-500 dark:group-hover:text-slate-950">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-600 dark:text-slate-400">
                      {description}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
