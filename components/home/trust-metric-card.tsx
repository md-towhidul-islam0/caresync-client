"use client"

import { useEffect, useMemo, useRef } from "react"
import {
  Activity,
  Award,
  Clock,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react"
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useTransform,
} from "framer-motion"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { EASE_OUT } from "@/lib/motion"
import type { TrustMetric, TrustMetricIcon, TrustSource } from "@/lib/trust"

const METRIC_ICONS: Record<TrustMetricIcon, LucideIcon> = {
  activity: Activity,
  award: Award,
  shield: ShieldCheck,
  clock: Clock,
}

interface ParsedMetricValue {
  prefix: string
  target: number
  decimals: number
  suffix: string
  useGrouping: boolean
}

function parseMetricValue(value: string): ParsedMetricValue | null {
  const match = value.match(/^([^0-9]*)([0-9][0-9,]*(?:\.[0-9]+)?)(.*)$/)
  if (!match) return null

  const [, prefix, rawNumber, suffix] = match
  const target = Number(rawNumber.replace(/,/g, ""))
  if (!Number.isFinite(target)) return null

  const decimals = rawNumber.includes(".") ? rawNumber.split(".")[1].length : 0
  return {
    prefix,
    target,
    decimals,
    suffix,
    useGrouping: rawNumber.includes(","),
  }
}

function formatMetricNumber(parsed: ParsedMetricValue, value: number): string {
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
    useGrouping: parsed.useGrouping,
  }).format(value)
  return `${parsed.prefix}${formatted}${parsed.suffix}`
}

function AnimatedMetricValue({
  value,
  start,
  reduceMotion,
}: {
  value: string
  start: boolean
  reduceMotion: boolean
}) {
  const parsed = useMemo(() => parseMetricValue(value), [value])
  const count = useMotionValue(0)
  const display = useTransform(count, (latest) =>
    parsed ? formatMetricNumber(parsed, latest) : value
  )

  useEffect(() => {
    if (!parsed) return

    if (reduceMotion) {
      count.set(parsed.target)
      return
    }

    if (!start) return

    count.set(0)
    const controls = animate(count, parsed.target, {
      duration: 1.35,
      ease: EASE_OUT,
    })
    return () => controls.stop()
  }, [count, parsed, reduceMotion, start])

  if (!parsed) return <span>{value}</span>

  return (
    <>
      <span className="sr-only">{value}</span>
      <motion.span aria-hidden="true">{display}</motion.span>
    </>
  )
}

function SourceBadge({ source }: { source: TrustSource }) {
  const isLive = source === "live"
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wide uppercase ring-1 ${
        isLive
          ? "bg-teal-400/15 text-teal-200 ring-teal-300/25"
          : "bg-amber-400/15 text-amber-200 ring-amber-300/25"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${isLive ? "bg-teal-300" : "bg-amber-300"}`}
      />
      {isLive ? "Live" : "Demo"}
    </span>
  )
}

interface TrustMetricCardProps {
  metric: TrustMetric
  index: number
}

/** One metric tile inside the dark trust banner, with a count-up value and source badge. */
export function TrustMetricCard({ metric, index }: TrustMetricCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.35 })
  const reduce = usePrefersReducedMotion()
  const Icon = METRIC_ICONS[metric.icon]
  const cardClassName =
    "group relative flex h-full flex-col rounded-xl bg-white/[0.07] p-4 ring-1 ring-white/10 transition-colors duration-300 hover:bg-white/[0.11] motion-reduce:transition-none sm:p-5"

  const cardContent = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="flex size-10 items-center justify-center rounded-full bg-teal-400/15 text-teal-200 ring-1 ring-teal-300/20 transition-colors duration-300 group-hover:bg-teal-400/20">
          <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <SourceBadge source={metric.source} />
      </div>

      <dt className="mt-4 text-[11px] font-semibold tracking-[0.18em] text-teal-300 uppercase">
        {metric.label}
      </dt>
      <dd className="mt-1.5">
        <span className="block text-[1.75rem] leading-none font-extrabold tracking-tight text-white tabular-nums sm:text-3xl">
          <AnimatedMetricValue
            value={metric.value}
            start={reduce ? true : inView}
            reduceMotion={reduce}
          />
        </span>
        <span className="mt-2 block text-xs leading-5 text-blue-100/75">
          {metric.detail}
        </span>
      </dd>
    </>
  )

  if (reduce) {
    return (
      <div ref={ref} className={cardClassName}>
        {cardContent}
      </div>
    )
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.08 * index }}
      className={cardClassName}
    >
      {cardContent}
    </motion.div>
  )
}
