import Link from "next/link";
import { StethoscopeArt } from "@/components/home/stethoscope-art";

function PlusMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M9.2 2.2h5.6a1 1 0 0 1 1 1v5h5a1 1 0 0 1 1 1v5.6a1 1 0 0 1-1 1h-5v5a1 1 0 0 1-1 1H9.2a1 1 0 0 1-1-1v-5h-5a1 1 0 0 1-1-1V9.2a1 1 0 0 1 1-1h5v-5a1 1 0 0 1 1-1Z" />
    </svg>
  );
}

/** Healthcare-themed call-to-action banner with medical plus decorations and a stethoscope visual. */
export function HealthcareCta() {
  return (
    <>
      <section
        id="find-care"
        aria-labelledby="healthcare-cta-heading"
        className="relative isolate overflow-hidden bg-[#08376b]"
      >
        {/* Soft center glow adds depth to the flat navy background. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(24,86,156,0.5),transparent_68%)]"
        />

        {/* Subtle medical plus pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 text-[#0c3d7e]"
        >
          <PlusMark className="absolute top-[34%] left-[2.5%] w-3.5 opacity-80 sm:w-4" />
          <PlusMark className="absolute top-[42%] left-[8.5%] w-5 opacity-90 sm:left-[9%] sm:w-6" />
          <PlusMark className="absolute top-[56%] left-[14%] w-7 opacity-75 sm:top-[58%] sm:w-9" />
          <PlusMark className="absolute top-[66%] left-[1.5%] w-9 opacity-90 sm:top-[68%] sm:w-11" />
          <PlusMark className="absolute top-[82%] left-[19%] hidden w-10 opacity-70 sm:block" />
          <PlusMark className="absolute top-[36%] left-[24%] hidden w-3.5 opacity-55 lg:block" />
          <PlusMark className="absolute top-[13%] left-[31%] hidden w-4 opacity-40 md:block" />
          <PlusMark className="absolute top-[15%] right-[5%] hidden w-6 opacity-45 lg:block" />
          <PlusMark className="absolute top-[88%] left-[42%] hidden w-3 opacity-35 md:block" />
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-[90rem] flex-col items-center px-4 py-16 sm:px-6 sm:py-20 lg:min-h-[25.5rem] lg:justify-center lg:px-52 lg:py-20 xl:min-h-[27rem] xl:px-64">
          <p className="pl-[0.3em] text-center text-[11px] font-semibold tracking-[0.3em] text-teal-300 uppercase sm:text-xs sm:tracking-[0.34em]">
            Search Hospitals
          </p>
          <h2
            id="healthcare-cta-heading"
            className="mt-4 max-w-4xl text-center text-3xl leading-[1.15] font-extrabold tracking-tight text-balance text-white sm:text-4xl lg:text-[2.5rem] xl:text-[2.75rem]"
          >
            Find your Doctor or Hospital right now
          </h2>
          <p className="mt-3.5 text-center text-sm leading-6 text-blue-50/90 sm:text-[15px]">
            Find Doctor. Find Hospital
          </p>
          <Link
            href="/specialists"
            className="mt-7 inline-flex h-12 items-center justify-center rounded-[3px] bg-[#008570] px-6 text-sm font-bold tracking-tight text-white shadow-[0_12px_26px_-10px_rgba(2,6,23,0.65)] ring-1 ring-white/15 transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#006f5e] hover:shadow-[0_16px_30px_-10px_rgba(2,6,23,0.7)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-[15px]"
          >
            Search Your Doctor
          </Link>
        </div>

        {/* Stethoscope on small screens, placed in flow below the copy */}
        <div aria-hidden="true" className="pointer-events-none relative z-0 flex justify-center pb-10 lg:hidden">
          <StethoscopeArt idPrefix="cta-mobile" className="h-56 w-auto" />
        </div>

        {/* Stethoscope on desktop, anchored bottom-right and cropped by the banner edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-0 z-0 hidden translate-y-4 lg:block xl:right-14 2xl:right-28"
        >
          <StethoscopeArt idPrefix="cta-desktop" className="h-[26rem] w-auto" />
        </div>
      </section>

      {/* Thin pale strip beneath the banner, matching the reference rhythm. */}
      <div aria-hidden="true" className="h-3 bg-[#edf8fa] dark:bg-slate-900" />
    </>
  );
}
