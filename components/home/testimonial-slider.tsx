"use client"

import {
  useCallback,
  useEffect,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from "react"
import Image from "next/image"
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Quote,
  Star,
} from "lucide-react"
import { motion } from "framer-motion"
import { usePrefersReducedMotion } from "@/hooks/use-prefers-reduced-motion"
import { EASE_OUT } from "@/lib/motion"
import type { Testimonial } from "@/lib/trust"

const AUTO_ADVANCE_MS = 6500
const SWIPE_THRESHOLD = 56

/** Circular offset: positive slides sit to the right, negative ones to the left. */
function getSlideOffset(
  index: number,
  activeIndex: number,
  total: number
): number {
  if (index === activeIndex) return 0
  const forward = (index - activeIndex + total) % total
  return forward <= Math.floor(total / 2) ? 1 : -1
}

function TestimonialAvatar({ testimonial }: { testimonial: Testimonial }) {
  return (
    <span className="relative inline-flex size-12 shrink-0 overflow-hidden rounded-full bg-blue-900 text-sm font-bold text-white shadow-[0_8px_18px_-8px_rgba(8,55,107,0.55)] ring-2 ring-white sm:size-14 dark:bg-slate-800 dark:ring-slate-800">
      {testimonial.image ? (
        <Image
          src={testimonial.image}
          alt=""
          fill
          sizes="56px"
          draggable={false}
          className="object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center"
        >
          {testimonial.initials}
        </span>
      )}
    </span>
  )
}

function TestimonialSlide({ testimonial }: { testimonial: Testimonial }) {
  const isDemo = testimonial.source === "demo"
  const filledStars = Math.max(1, Math.min(5, Math.round(testimonial.rating)))

  return (
    <figure className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <div
          role="img"
          aria-label={`Rated ${testimonial.rating} out of 5 stars`}
          className="flex items-center gap-0.5 text-amber-400"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Star
              key={index}
              aria-hidden="true"
              strokeWidth={1.8}
              className={`size-4 ${
                index < filledStars
                  ? "fill-current"
                  : "fill-transparent text-slate-300 dark:text-slate-600"
              }`}
            />
          ))}
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
            isDemo
              ? "bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-400/10 dark:text-amber-200 dark:ring-amber-300/20"
              : "bg-teal-50 text-teal-700 ring-teal-200 dark:bg-teal-400/10 dark:text-teal-200 dark:ring-teal-300/20"
          }`}
        >
          <span>{isDemo ? "Demo review" : "Verified review"}</span>
          <span aria-hidden="true" className="opacity-40">
            •
          </span>
          <span>{testimonial.department}</span>
        </span>
      </div>

      <blockquote className="mt-5 text-base leading-7 font-medium text-slate-700 sm:text-lg sm:leading-8 dark:text-slate-200">
        &ldquo;{testimonial.quote}&rdquo;
      </blockquote>

      <figcaption className="mt-auto flex items-center gap-3.5 pt-6">
        <TestimonialAvatar testimonial={testimonial} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold text-blue-900 sm:text-[15px] dark:text-white">
            {testimonial.name}
          </span>
          <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
            {testimonial.role}
          </span>
        </span>
      </figcaption>
    </figure>
  )
}

interface TestimonialSliderProps {
  testimonials: Testimonial[]
}

/**
 * Accessible testimonial carousel powered by Framer Motion.
 * Slides are stacked in one CSS grid cell so the card keeps a stable height
 * while opacity/position animate between reviews.
 */
export function TestimonialSlider({ testimonials }: TestimonialSliderProps) {
  const total = testimonials.length
  const [activeIndex, setActiveIndex] = useState(0)
  const [manuallyPaused, setManuallyPaused] = useState(false)
  const [isHovering, setIsHovering] = useState(false)
  const [isFocusWithin, setIsFocusWithin] = useState(false)
  const [resumeWhileFocused, setResumeWhileFocused] = useState(false)
  const reduce = usePrefersReducedMotion()

  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0
  const active = testimonials[safeIndex]

  const goNext = useCallback(() => {
    if (total <= 1) return
    setActiveIndex(
      (current) => ((((current % total) + total) % total) + 1) % total
    )
  }, [total])

  const goPrev = useCallback(() => {
    if (total <= 1) return
    setActiveIndex(
      (current) => ((((current % total) + total) % total) - 1 + total) % total
    )
  }, [total])

  const goTo = useCallback(
    (index: number) => {
      if (total <= 1) return
      setActiveIndex(((index % total) + total) % total)
    },
    [total]
  )

  const focusPaused = isFocusWithin && !resumeWhileFocused
  const isAutoPlaying =
    total > 1 && !reduce && !manuallyPaused && !isHovering && !focusPaused

  useEffect(() => {
    if (!isAutoPlaying) return
    const timer = window.setTimeout(() => {
      setActiveIndex((safeIndex + 1) % total)
    }, AUTO_ADVANCE_MS)
    return () => window.clearTimeout(timer)
  }, [isAutoPlaying, safeIndex, total])

  if (total === 0 || !active) return null

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault()
      goPrev()
    } else if (event.key === "ArrowRight") {
      event.preventDefault()
      goNext()
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocusWithin(false)
      setResumeWhileFocused(false)
    }
  }

  const handleTogglePaused = () => {
    if (manuallyPaused) {
      setManuallyPaused(false)
      setResumeWhileFocused(true)
    } else {
      setManuallyPaused(true)
      setResumeWhileFocused(false)
    }
  }

  const iconButtonClass =
    "inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-400 dark:hover:bg-teal-950 dark:hover:text-teal-300"

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Patient testimonials"
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onFocusCapture={() => setIsFocusWithin(true)}
      onBlurCapture={handleBlur}
      className="relative z-10 mx-auto -mt-10 w-[calc(100%-1rem)] max-w-5xl overflow-hidden rounded-[1.5rem] bg-white shadow-[0_24px_60px_-24px_rgba(8,55,107,0.35)] ring-1 ring-slate-900/[0.05] sm:-mt-14 sm:w-[calc(100%-3rem)] dark:bg-slate-950 dark:ring-slate-800"
    >
      <Quote
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-5 size-16 text-teal-600/[0.08] sm:top-7 sm:right-8 sm:size-24 dark:text-teal-400/10"
      />

      <div className="relative p-5 sm:p-8 lg:p-10">
        <div className="grid">
          {testimonials.map((testimonial, index) => {
            const isActive = index === safeIndex
            const offset = getSlideOffset(index, safeIndex, total)
            const canDrag = isActive && !reduce && total > 1

            return (
              <motion.div
                key={testimonial.id}
                initial={false}
                animate={
                  isActive
                    ? { opacity: 1, x: 0, scale: 1 }
                    : reduce
                      ? { opacity: 0, x: 0, scale: 1 }
                      : { opacity: 0, x: offset * 44, scale: 0.985 }
                }
                transition={
                  reduce
                    ? { duration: 0.2, ease: "easeOut" }
                    : { duration: 0.42, ease: EASE_OUT }
                }
                drag={canDrag ? "x" : false}
                dragDirectionLock
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.14}
                dragMomentum={false}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -SWIPE_THRESHOLD) goNext()
                  else if (info.offset.x > SWIPE_THRESHOLD) goPrev()
                }}
                style={{
                  zIndex: isActive ? 1 : 0,
                  pointerEvents: isActive ? "auto" : "none",
                  touchAction: canDrag ? "pan-y" : undefined,
                }}
                aria-hidden={!isActive}
                inert={!isActive}
                className={`col-start-1 row-start-1 h-full ${
                  canDrag ? "cursor-grab active:cursor-grabbing" : ""
                }`}
              >
                <TestimonialSlide testimonial={testimonial} />
              </motion.div>
            )
          })}
        </div>

        {total > 1 ? (
          <div className="mt-6 flex flex-col-reverse items-center gap-4 border-t border-slate-100 pt-5 sm:mt-7 sm:flex-row sm:justify-between dark:border-slate-800">
            {/* Pagination */}
            <div
              role="group"
              aria-label="Choose testimonial"
              className="flex items-center gap-0.5"
            >
              {testimonials.map((testimonial, index) => {
                const isCurrent = index === safeIndex
                return (
                  <button
                    key={testimonial.id}
                    type="button"
                    onClick={() => goTo(index)}
                    aria-label={`Show testimonial ${index + 1} of ${total}: ${testimonial.name}`}
                    aria-current={isCurrent ? "true" : undefined}
                    className="group flex h-8 w-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none ${
                        isCurrent
                          ? "w-5 bg-teal-600 dark:bg-teal-400"
                          : "w-2 bg-slate-200 group-hover:bg-slate-300 dark:bg-slate-700 dark:group-hover:bg-slate-600"
                      }`}
                    />
                  </button>
                )
              })}
            </div>

            {/* Playback + navigation controls */}
            <div className="flex items-center gap-2">
              {!reduce ? (
                <button
                  type="button"
                  onClick={handleTogglePaused}
                  aria-label={
                    manuallyPaused
                      ? "Resume automatic testimonial rotation"
                      : "Pause automatic testimonial rotation"
                  }
                  className={iconButtonClass}
                >
                  {manuallyPaused ? (
                    <Play className="size-4" aria-hidden="true" />
                  ) : (
                    <Pause className="size-4" aria-hidden="true" />
                  )}
                </button>
              ) : null}
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous testimonial"
                className={iconButtonClass}
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next testimonial"
                className={iconButtonClass}
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Testimonial ${safeIndex + 1} of ${total}: ${active.name}`}
      </p>
    </div>
  )
}
