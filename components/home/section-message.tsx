import type { LucideIcon } from "lucide-react"
import { AlertTriangle, Inbox, RotateCw } from "lucide-react"

type SectionMessageProps = {
  tone: "empty" | "error"
  title: string
  description: string
  icon?: LucideIcon
  onRetry?: () => void
  retryLabel?: string
}

/** Shared empty / error panel used by the dynamic home page sections. */
export function SectionMessage({
  tone,
  title,
  description,
  icon,
  onRetry,
  retryLabel = "Try again",
}: SectionMessageProps) {
  const Icon = icon ?? (tone === "error" ? AlertTriangle : Inbox)
  const isError = tone === "error"

  return (
    <div
      role={isError ? "alert" : "status"}
      className={`mx-auto flex w-full max-w-lg flex-col items-center rounded-md px-6 py-10 text-center ${
        isError
          ? "border border-red-100 bg-red-50/60 dark:border-red-900/50 dark:bg-red-950/40"
          : "border border-slate-200/80 bg-white shadow-[2px_4px_14px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-slate-900 dark:shadow-none"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex size-12 items-center justify-center rounded-full ${
          isError
            ? "bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-300"
            : "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-300"
        }`}
      >
        <Icon className="size-6" strokeWidth={1.6} />
      </span>
      <h3 className="mt-4 text-base font-semibold text-slate-900 dark:text-white">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-500 dark:text-slate-400">
        {description}
      </p>
      {isError && onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-xs bg-teal-600 px-5 text-sm font-semibold text-white shadow-[2px_4px_10px_rgba(13,148,136,0.28)] transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
        >
          <RotateCw className="size-4" aria-hidden="true" />
          {retryLabel}
        </button>
      ) : null}
    </div>
  )
}
