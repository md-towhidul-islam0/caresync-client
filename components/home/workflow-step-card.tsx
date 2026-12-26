import type { LucideIcon } from "lucide-react"

interface WorkflowStepCardProps {
  step: string
  title: string
  description: string
  icon: LucideIcon
}

/** One numbered step in the "How HealthHelp Works" timeline. */
export function WorkflowStepCard({
  step,
  title,
  description,
  icon: Icon,
}: WorkflowStepCardProps) {
  return (
    <div className="flex h-full w-full flex-col items-center">
      {/* Icon medallion sits on the timeline connector */}
      <div className="relative z-10 mb-5 flex size-18 items-center justify-center rounded-full bg-[#edf8fa] text-teal-600 shadow-[0_12px_24px_-14px_rgba(13,148,136,0.65)] ring-4 ring-white transition-[background-color,color,box-shadow,translate] duration-300 ease-out group-hover:-translate-y-1 group-hover:bg-teal-600 group-hover:text-white group-hover:shadow-[0_18px_30px_-14px_rgba(13,148,136,0.7)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 dark:bg-slate-800 dark:text-teal-400 dark:ring-slate-950 dark:group-hover:bg-teal-500 dark:group-hover:text-white">
        <Icon className="size-8" strokeWidth={1.75} aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-blue-900 text-[11px] font-bold tracking-tight text-white shadow-sm ring-2 ring-white dark:bg-teal-500 dark:ring-slate-900"
        >
          {step}
        </span>
      </div>

      <div className="flex w-full flex-1 flex-col items-center rounded-md bg-white p-6 text-center shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] transition-[translate,box-shadow,background-color] duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-[4px_10px_24px_rgba(15,23,42,0.12)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 dark:bg-slate-900 dark:ring-slate-800 dark:group-hover:bg-slate-800/80">
        <span className="text-[11px] font-semibold tracking-[0.2em] text-teal-600 uppercase dark:text-teal-400">
          Step {step}
        </span>
        <h3 className="mt-1.5 text-lg font-bold tracking-tight text-blue-900 dark:text-white">
          {title}
        </h3>
        <p className="mt-2.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {description}
        </p>
      </div>
    </div>
  )
}
