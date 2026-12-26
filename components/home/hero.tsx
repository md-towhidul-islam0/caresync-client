import Image from "next/image";
import { Pill, Stethoscope } from "lucide-react";
// Imagery: clinic interior from Unsplash; hero doctor portrait supplied in image/Hero image.jpg.
import clinicPhoto from "@/image/hero-clinic.jpg";
import doctorPhoto from "@/image/Hero image.jpg";
import { HeroSearch } from "@/components/home/hero-search";
import styles from "./hero.module.css";

function MedicalPlus({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M48 6h24a6 6 0 0 1 6 6v30h30a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H78v30a6 6 0 0 1-6 6H48a6 6 0 0 1-6-6V78H12a6 6 0 0 1-6-6V48a6 6 0 0 1 6-6h30V12a6 6 0 0 1 6-6Z" />
    </svg>
  );
}

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-white pb-14 sm:pb-16 lg:pb-20 dark:bg-slate-950"
    >
      {/* Hero banner */}
      <div className="relative overflow-hidden">
        {/* Animated healthcare background */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className={`absolute inset-0 ${styles.bgShift}`} />

          {/* Faint clinic interior on the right */}
          <div className="absolute inset-y-0 right-0 hidden w-[62%] lg:block">
            <Image
              src={clinicPhoto}
              alt=""
              fill
              sizes="62vw"
              className="object-cover object-center opacity-20 mix-blend-multiply dark:opacity-10 dark:mix-blend-screen"
            />
            <div className="absolute inset-0 bg-linear-to-r from-[#d9f7f2] via-[#d9f7f2]/55 to-[#c9f1ee]/20 dark:from-slate-950 dark:via-slate-950/70 dark:to-slate-900/30" />
          </div>

          {/* Soft moving glows */}
          <div
            className={`absolute -top-24 left-[16%] size-72 rounded-full bg-emerald-200/40 blur-3xl dark:bg-emerald-500/10 ${styles.glowPulse}`}
          />
          <div
            className={`absolute -right-10 -bottom-28 size-96 rounded-full bg-cyan-200/45 blur-3xl dark:bg-cyan-500/10 ${styles.glowPulse}`}
            style={{ animationDelay: "-4s" }}
          />

          {/* Teal block behind the doctor */}
          <div className="absolute bottom-[46px] left-0 h-[230px] w-[82%] bg-teal-600 sm:bottom-[60px] sm:h-[260px] sm:w-[58%] lg:top-[21%] lg:bottom-auto lg:h-[59%] lg:w-[43%] dark:bg-teal-700">
            <MedicalPlus className="absolute -left-10 top-7 size-48 text-white/10 lg:top-10 lg:size-56" />
            <MedicalPlus className="absolute bottom-8 left-[30%] size-16 rotate-12 text-white/10 lg:size-24" />
          </div>

          {/* Floating medical elements */}
          <div
            className={`absolute top-[11%] left-[45%] hidden lg:block ${styles.floatSlow}`}
            style={{ animationDelay: "-2s" }}
          >
            <MedicalPlus className="size-12 rotate-12 text-teal-600/40 xl:size-14 dark:text-teal-400/30" />
          </div>
          <div
            className={`absolute top-[7%] left-[31%] hidden md:block ${styles.floatSlower}`}
            style={{ animationDelay: "-4s" }}
          >
            <MedicalPlus className="size-6 rotate-12 text-emerald-500/40 lg:size-7 dark:text-emerald-400/30" />
          </div>
          <div
            className={`absolute right-[7%] bottom-[26%] hidden lg:block ${styles.floatSlow}`}
            style={{ animationDelay: "-3s" }}
          >
            <MedicalPlus className="size-9 -rotate-12 text-teal-600/30 dark:text-teal-400/25" />
          </div>
          <div
            className={`absolute top-[15%] right-[5%] hidden size-14 items-center justify-center rounded-2xl bg-white/55 text-teal-700 shadow-sm shadow-teal-900/5 ring-1 ring-white/70 backdrop-blur-sm xl:flex dark:bg-slate-800/70 dark:text-teal-300 dark:ring-slate-700/70 ${styles.floatSlower}`}
            style={{ animationDelay: "-1.5s" }}
          >
            <Stethoscope className="size-6" />
          </div>
          <div
            className={`absolute right-[12%] bottom-[24%] hidden size-12 items-center justify-center rounded-full bg-white/55 text-teal-700 shadow-sm ring-1 ring-white/70 backdrop-blur-sm xl:flex dark:bg-slate-800/70 dark:text-teal-300 dark:ring-slate-700/70 ${styles.floatDrift}`}
            style={{ animationDelay: "-5s" }}
          >
            <Pill className="size-5" />
          </div>
          <div className="absolute top-[22%] left-[39%] hidden size-3 rounded-full bg-teal-400/50 lg:block dark:bg-teal-400/40" />
          <div className="absolute right-[26%] bottom-[17%] hidden size-2.5 rounded-full bg-white/70 lg:block dark:bg-slate-400/50" />
        </div>

        {/* Headline */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1500px] flex-col px-4 pt-12 sm:px-6 sm:pt-16 lg:min-h-[600px] lg:flex-row lg:items-center lg:px-10 lg:pt-0 lg:pb-28 xl:min-h-[660px] xl:px-16 2xl:min-h-[700px]">
          <div className="w-full max-w-xl animate-in fade-in-0 slide-in-from-bottom-6 fill-mode-both duration-700 motion-reduce:animate-none lg:ml-auto lg:w-[56%] lg:max-w-2xl">
            <h1
              id="hero-heading"
              className="text-4xl leading-[1.08] font-bold tracking-tight text-balance text-teal-600 sm:text-5xl xl:text-6xl dark:text-teal-400"
            >
              Promising better health and <span className="text-blue-700 dark:text-sky-400">well-being!</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
              Our ambition is to give people a better chance of a happier life
            </p>
          </div>
        </div>

        {/* Doctor portrait */}
        <div className="relative z-20 mx-auto mt-2 flex w-full justify-center px-4 pb-24 sm:px-6 lg:absolute lg:bottom-32 lg:left-[4%] lg:mx-0 lg:mt-0 lg:w-[300px] lg:justify-start lg:px-0 lg:pb-0 xl:left-[7%] xl:w-[340px] 2xl:bottom-36 2xl:left-[9%] 2xl:w-[365px]">
          <div className="w-[225px] animate-in fade-in-0 slide-in-from-left-8 fill-mode-both duration-700 motion-reduce:animate-none sm:w-[275px] lg:w-full">
            <div className="overflow-hidden rounded-[1.75rem] bg-sky-100 shadow-[0_28px_55px_-20px_rgba(15,118,110,0.5)] ring-4 ring-white/70 sm:rounded-[2rem] dark:bg-slate-800 dark:shadow-[0_28px_55px_-20px_rgba(45,212,191,0.25)] dark:ring-slate-700/70">
              <Image
                src={doctorPhoto}
                alt="Smiling doctor in a white coat holding a notebook and stethoscope"
                preload
                placeholder="blur"
                sizes="(min-width: 1536px) 365px, (min-width: 1280px) 340px, (min-width: 1024px) 300px, (min-width: 640px) 275px, 225px"
                className="aspect-[3/4] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Floating search panel */}
      <div className="relative z-30 mx-auto -mt-20 w-full max-w-7xl animate-in fade-in-0 slide-in-from-bottom-10 fill-mode-both px-4 duration-700 delay-150 motion-reduce:animate-none sm:px-6 lg:-mt-28 lg:px-8">
        <HeroSearch />
      </div>
    </section>
  );
}

export default Hero;
