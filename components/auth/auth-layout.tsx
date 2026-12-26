import type { ReactNode } from "react";
import { HeartPulse, ShieldCheck, Stethoscope, Video } from "lucide-react";

const highlights = [
  {
    icon: Video,
    title: "Online consultations",
    description: "Meet verified specialists by video, from anywhere.",
  },
  {
    icon: Stethoscope,
    title: "20+ departments",
    description: "Find the right care for every health concern.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description: "Your records and prescriptions stay protected.",
  },
];

export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-[calc(100svh-7.5rem)] w-full bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] dark:bg-slate-950">
      <section className="flex items-center justify-center px-4 py-10 sm:px-6 sm:py-14 lg:px-10 xl:px-16">
        <div className="w-full max-w-md">
          <p className="text-xs font-semibold tracking-[0.2em] text-teal-600 uppercase dark:text-teal-400">
            HealthHelp
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-slate-100">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-teal-500 p-10 text-white lg:flex lg:flex-col lg:justify-center xl:p-14 dark:border-l dark:border-slate-800 dark:from-slate-900 dark:via-blue-950 dark:to-teal-950">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 size-80 rounded-full bg-white/10 blur-3xl dark:bg-white/5"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-28 -left-20 size-80 rounded-full bg-teal-300/25 blur-3xl dark:bg-teal-500/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.07] dark:opacity-[0.05]"
          style={{
            backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium ring-1 ring-white/20 backdrop-blur dark:bg-white/5 dark:ring-white/10">
            <HeartPulse className="size-3.5" aria-hidden="true" />
            Care that puts you first
          </span>

          <h2 className="mt-6 text-3xl leading-tight font-bold tracking-tight xl:text-4xl">
            Your health journey, all in one place.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-blue-50/90">
            Book trusted specialists, consult online and keep your medical records organised —
            securely.
          </p>

          <ul className="mt-8 space-y-5">
            {highlights.map(({ icon: Icon, title, description }) => (
              <li key={title} className="flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15 dark:bg-white/5 dark:ring-white/10">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-blue-50/80">{description}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur dark:border-white/10 dark:bg-white/5">
            <svg viewBox="0 0 240 40" fill="none" aria-hidden="true" className="h-10 w-full">
              <path
                d="M0 22h40l8-12 10 24 9-28 8 22 7-6h30l8-8 8 16 7-8h105"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-teal-200"
              />
            </svg>
            <div className="mt-2 flex items-center justify-between text-xs text-blue-50/80">
              <span>Live consultations</span>
              <span className="font-semibold text-white">24 / 7</span>
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
}
