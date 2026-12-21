import Link from "next/link";
import { specialties } from "@/lib/specialties";
import { SpecialtyCard } from "@/components/home/specialty-card";

export function Specialties() {
  return (
    <section
      id="specialties"
      aria-labelledby="specialties-heading"
      className="relative isolate scroll-mt-20 overflow-hidden bg-[#edf8fa] py-16 sm:py-20 lg:scroll-mt-28 lg:py-24"
    >
      {/* Soft ambient glows keep the flat reference background feeling airy. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-cyan-100/60 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-teal-100/50 blur-3xl" />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="text-center">
          <h2
            id="specialties-heading"
            className="text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem]"
          >
            View Doctors by Specialties
          </h2>
          <p className="mt-3 pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs">
            Specialties
          </p>
        </header>

        <ul
          role="list"
          className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:auto-rows-fr lg:grid-cols-4 lg:gap-6"
        >
          {specialties.map((specialty) => (
            <li key={specialty.slug} className="h-full">
              <SpecialtyCard specialty={specialty} />
            </li>
          ))}
        </ul>

        <div className="mt-10 flex justify-center lg:mt-12">
          <Link
            href="/specialists"
            className="inline-flex h-11 items-center justify-center rounded-xs bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_10px_rgba(13,148,136,0.28)] transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-[2px_10px_20px_rgba(13,148,136,0.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-[15px]"
          >
            View All
          </Link>
        </div>
      </div>
    </section>
  );
}
