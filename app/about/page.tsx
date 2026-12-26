import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Building2,
  CheckCircle2,
  Compass,
  CreditCard,
  HeartHandshake,
  HeartPulse,
  Lock,
  ShieldCheck,
  Stethoscope,
  Target,
  type LucideIcon,
} from "lucide-react";
import { StethoscopeArt } from "@/components/home/stethoscope-art";

export const metadata: Metadata = {
  title: "About Us | HealthHelp",
  description:
    "Learn about HealthHelp's mission, clinical standards, advisory team, and partner medical centers.",
};

interface Advisor {
  name: string;
  qualifications: string;
  specialty: string;
  image: string;
}

interface PartnerCenter {
  name: string;
  type: string;
  city: string;
}

interface ClinicalStandard {
  title: string;
  description: string;
  icon: LucideIcon;
}

const ADVISORY_TEAM: Advisor[] = [
  {
    name: "Dr. Momenuzzaman",
    qualifications: "MBBS, MD (Cardiology)",
    specialty: "Cardiology & Clinical Governance",
    image: "/doctors/momenuzzaman.png",
  },
  {
    name: "Dr. Kohinoor Akther Banu",
    qualifications: "MBBS, FCPS (Gynecology & Obstetrics)",
    specialty: "Women's Health & Maternal Care",
    image: "/doctors/kohinoor-akther-banu.png",
  },
  {
    name: "Dr. Khayer Miah",
    qualifications: "MBBS, MD (Internal Medicine)",
    specialty: "Internal Medicine & Primary Care",
    image: "/doctors/khayer-miah.png",
  },
  {
    name: "Dr. Mahboba Akther",
    qualifications: "MBBS, DCH (Pediatrics)",
    specialty: "Pediatrics & Child Wellness",
    image: "/doctors/mahboba-akther.png",
  },
];

const PARTNER_CENTERS: PartnerCenter[] = [
  {
    name: "Dhaka Central Specialist Hospital",
    type: "Multi-Specialty Hospital",
    city: "Dhaka",
  },
  {
    name: "Green Crescent Medical Clinic",
    type: "Outpatient & Chamber Care",
    city: "Chattogram",
  },
  {
    name: "Apex Diagnostic & Imaging Center",
    type: "Diagnostics & Pathology",
    city: "Sylhet",
  },
  {
    name: "Metro Care Heart & Neuro Institute",
    type: "Specialty Care Center",
    city: "Rajshahi",
  },
];

const CLINICAL_STANDARDS: ClinicalStandard[] = [
  {
    title: "Doctor Verification",
    description:
      "Every specialist profile undergoes credential and registration review before appearing in search results.",
    icon: ShieldCheck,
  },
  {
    title: "Patient Privacy",
    description:
      "Personal health details, appointment notes, and consultation records are handled with strict confidentiality.",
    icon: Lock,
  },
  {
    title: "Secure Payments",
    description:
      "Transparent consultation fees with encrypted checkout and instant digital booking receipts.",
    icon: CreditCard,
  },
  {
    title: "Quality Healthcare",
    description:
      "Structured appointment slots reduce waiting times and help doctors focus on attentive care.",
    icon: HeartPulse,
  },
  {
    title: "Professional Medical Guidance",
    description:
      "Clear department navigation and verified specialist profiles help patients choose the right care.",
    icon: Stethoscope,
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1 bg-white dark:bg-slate-950">
      {/* Hero Section */}
      <section
        aria-labelledby="about-hero-heading"
        className="relative isolate overflow-hidden bg-[#08376b] py-16 sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(24,86,156,0.5),transparent_68%)]"
        />

        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-300 uppercase sm:text-xs">
              About HealthHelp
            </p>
            <h1
              id="about-hero-heading"
              className="mt-3 text-3xl leading-[1.15] font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl"
            >
              Connecting Patients with Trusted Specialist Care
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-blue-50/90 sm:text-base">
              HealthHelp is built to make finding verified doctors, comparing availability, and
              booking in-person or online consultations simple, transparent, and reliable.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/specialists"
                className="inline-flex h-11 items-center justify-center rounded-[3px] bg-[#008570] px-6 text-sm font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,6,23,0.65)] ring-1 ring-white/15 transition-[translate,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#006f5e]"
              >
                Find Specialists
              </Link>
              <Link
                href="/#how-it-works"
                className="inline-flex h-11 items-center justify-center rounded-[3px] border border-white/25 bg-white/10 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/15"
              >
                How It Works
              </Link>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <StethoscopeArt idPrefix="about-hero" className="h-56 w-auto sm:h-64 lg:h-72" />
          </div>
        </div>
      </section>

      {/* Our Vision & Mission */}
      <section
        aria-labelledby="vision-mission-heading"
        className="bg-white py-16 sm:py-20 lg:py-24 dark:bg-slate-950"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
              Purpose &amp; Direction
            </p>
            <h2
              id="vision-mission-heading"
              className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl dark:text-sky-100"
            >
              Our Vision &amp; Mission
            </h2>
          </header>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-12 lg:gap-8">
            <article className="rounded-md bg-[#edf8fa] p-6 ring-1 ring-teal-900/[0.06] transition-transform duration-300 hover:-translate-y-1 sm:p-8 dark:bg-slate-900 dark:ring-slate-800">
              <div className="flex size-12 items-center justify-center rounded-full bg-teal-600 text-white">
                <Compass className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-blue-900 dark:text-sky-100">Our Vision</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-[15px] dark:text-slate-300">
                A healthcare experience where every patient can discover qualified specialists,
                understand consultation options clearly, and access timely medical care without
                unnecessary friction or uncertainty.
              </p>
            </article>

            <article className="rounded-md bg-[#edf8fa] p-6 ring-1 ring-teal-900/[0.06] transition-transform duration-300 hover:-translate-y-1 sm:p-8 dark:bg-slate-900 dark:ring-slate-800">
              <div className="flex size-12 items-center justify-center rounded-full bg-blue-900 text-white">
                <Target className="size-6" aria-hidden="true" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-blue-900 dark:text-sky-100">Our Mission</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-[15px] dark:text-slate-300">
                To bridge patients and verified medical professionals through real-time slot
                scheduling, transparent fees, and dependable digital consultation tools that
                respect both patient time and clinical standards.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Healthcare Advisory Team */}
      <section
        aria-labelledby="advisory-team-heading"
        className="bg-[#edf8fa] py-16 sm:py-20 lg:py-24 dark:bg-slate-950"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
              Medical Leadership
            </p>
            <h2
              id="advisory-team-heading"
              className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl dark:text-sky-100"
            >
              Healthcare Advisory Team
            </h2>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              Experienced clinicians guiding our specialist directory and patient care standards.
            </p>
          </header>

          <ul
            role="list"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4"
          >
            {ADVISORY_TEAM.map((advisor) => (
              <li
                key={advisor.name}
                className="group flex flex-col items-center rounded-md bg-white p-6 text-center shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[4px_10px_24px_rgba(15,23,42,0.12)] dark:bg-slate-900 dark:ring-slate-800"
              >
                <div className="relative size-24 overflow-hidden rounded-full bg-slate-100 ring-4 ring-[#edf8fa] dark:bg-slate-800 dark:ring-slate-800">
                  <Image
                    src={advisor.image}
                    alt={advisor.name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <h3 className="mt-4 text-base font-bold text-blue-900 dark:text-sky-100">{advisor.name}</h3>
                <p className="mt-1 text-xs font-semibold text-teal-600 dark:text-teal-400">
                  {advisor.qualifications}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">{advisor.specialty}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Partner Medical Centers */}
      <section
        aria-labelledby="partner-centers-heading"
        className="bg-white py-16 sm:py-20 lg:py-24 dark:bg-slate-950"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
              Care Network
            </p>
            <h2
              id="partner-centers-heading"
              className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl dark:text-sky-100"
            >
              Partner Medical Centers
            </h2>
            <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
              Illustrative network of hospitals, clinics, and diagnostic centers
            </p>
          </header>

          <ul
            role="list"
            className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4"
          >
            {PARTNER_CENTERS.map((center) => (
              <li
                key={center.name}
                className="flex flex-col justify-between rounded-md bg-white p-6 shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.05] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[4px_10px_24px_rgba(15,23,42,0.12)] dark:bg-slate-900 dark:ring-slate-800"
              >
                <div>
                  <div className="flex size-11 items-center justify-center rounded-full bg-[#edf8fa] text-teal-600 dark:bg-slate-800 dark:text-teal-400">
                    <Building2 className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-blue-900 dark:text-sky-100">{center.name}</h3>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{center.type}</p>
                </div>
                <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  {center.city}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Core Clinical Standards */}
      <section
        aria-labelledby="clinical-standards-heading"
        className="bg-[#edf8fa] py-16 sm:py-20 lg:py-24 dark:bg-slate-950"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <header className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
              Our Commitment
            </p>
            <h2
              id="clinical-standards-heading"
              className="mt-3 text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl dark:text-sky-100"
            >
              Core Clinical Standards
            </h2>
          </header>

          <ul
            role="list"
            className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3"
          >
            {CLINICAL_STANDARDS.map((standard) => {
              const Icon = standard.icon;
              return (
                <li
                  key={standard.title}
                  className="rounded-md bg-white p-6 shadow-[2px_4px_14px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] transition-transform duration-300 hover:-translate-y-1 dark:bg-slate-900 dark:ring-slate-800"
                >
                  <div className="flex size-11 items-center justify-center rounded-full bg-[#edf8fa] text-teal-600 dark:bg-slate-800 dark:text-teal-400">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-blue-900 dark:text-sky-100">{standard.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{standard.description}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* CTA Section */}
      <section
        aria-labelledby="about-cta-heading"
        className="bg-[#08376b] py-14 text-center sm:py-16"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-teal-500/20 text-teal-300">
            <HeartHandshake className="size-6" aria-hidden="true" />
          </div>
          <h2
            id="about-cta-heading"
            className="mt-4 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
          >
            Ready to Book Your Consultation?
          </h2>
          <p className="mt-3 text-sm leading-6 text-blue-100/90 sm:text-base">
            Browse verified specialists by department and reserve your preferred appointment slot
            in minutes.
          </p>
          <div className="mt-7 flex justify-center">
            <Link
              href="/specialists"
              className="inline-flex h-12 items-center justify-center rounded-[3px] bg-[#008570] px-7 text-sm font-bold text-white shadow-[0_12px_26px_-10px_rgba(2,6,23,0.65)] ring-1 ring-white/15 transition-[translate,background-color] duration-300 hover:-translate-y-0.5 hover:bg-[#006f5e]"
            >
              Find Specialists &amp; Book Now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
