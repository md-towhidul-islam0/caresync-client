import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Building2,
  Calendar,
  ChevronRight,
  Clock,
  Coffee,
  MapPin,
  Stethoscope,
  Timer,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { getDoctorById } from "@/lib/catalog";
import { SpecialtyGlyph } from "@/lib/specialties";
import {
  DoctorSchedulesSection,
  type ScheduleItem,
} from "@/components/specialists/doctor-schedules-section";

export const dynamic = "force-dynamic";

type DoctorPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    canceled?: string;
    success?: string;
  }>;
};

async function getDoctorSchedules(doctorId: string): Promise<ScheduleItem[]> {
  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${apiBase}/api/v1/schedule/getschedule`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list: ScheduleItem[] = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];
    return list.filter(
      (item) => item.doctorId === doctorId && item.isActive !== false
    );
  } catch {
    return [];
  }
}

const TITLES = /^(?:(?:assoc\.?|assistant|associate|prof\.?|professor|dr\.?|doctor)\s+)+/i;

function initialsOf(name: string) {
  const parts = name.replace(TITLES, "").split(/\s+/).filter(Boolean);
  const words = parts.length > 1 ? parts : name.split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

async function getDoctorByUserIdOrId(id: string) {
  const fromCatalog = await getDoctorById(id);
  if (fromCatalog) return fromCatalog;

  try {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${apiBase}/api/v1/doctor`, { cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    const list = Array.isArray(json) ? json : Array.isArray(json?.data) ? json.data : [];
    const found = list.find(
      (d: Record<string, unknown>) =>
        d.userId === id || d._id === id || d.id === id
    );
    if (!found) return null;
    return {
      id: String(found.userId ?? found._id ?? found.id ?? id),
      name: String(found.name ?? "Doctor"),
      qualifications: String(found.qualifications ?? ""),
      specialtyName: String(found.specialtyName ?? found.specialty ?? "Specialist"),
      specialtyIcon: String(found.specialtyIcon ?? "stethoscope"),
      workplace: String(found.workplace ?? ""),
      workingArea: String(found.workingArea ?? ""),
      experienceYears: Number(found.experienceYears ?? 0),
      consultationFee: Number(found.consultationFee ?? 0),
      image: found.image ? String(found.image) : null,
      bio: found.bio ? String(found.bio) : "",
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: DoctorPageProps): Promise<Metadata> {
  const { id } = await params;
  const [doctor, schedules] = await Promise.all([
    getDoctorByUserIdOrId(id),
    getDoctorSchedules(id),
  ]);

  if (!doctor) {
    return { title: "Doctor not found | HealthHelp" };
  }

  return {
    title: `${doctor.name} | HealthHelp`,
    description: `${doctor.name} is a ${doctor.specialtyName} at ${doctor.workplace}, ${doctor.workingArea}. Qualifications: ${doctor.qualifications}.`,
  };
}

export default async function DoctorProfilePage({ params, searchParams, }: DoctorPageProps) {
  const { id } = await params;
  const [doctor, schedules] = await Promise.all([
    getDoctorByUserIdOrId(id),
    getDoctorSchedules(id),
  ]);
  const { canceled, success } = await searchParams;
  if (canceled) {
    console.log(
      'Order canceled -- continue to shop around and check out when you\'re ready.'
    )
  }

  if (!doctor) notFound();

  const facts = [
    {
      label: "Specialty",
      value: doctor.specialtyName,
      icon: (
        <SpecialtyGlyph icon={doctor.specialtyIcon} className="size-5" strokeWidth={1.7} />
      ),
    },
    {
      label: "Working in",
      value: doctor.workplace,
      icon: <Building2 className="size-5" strokeWidth={1.7} aria-hidden="true" />,
    },
    {
      label: "Working area",
      value: doctor.workingArea,
      icon: <MapPin className="size-5" strokeWidth={1.7} aria-hidden="true" />,
    },
  ];

  return (
    <main className="flex-1 bg-[#edf8fa] dark:bg-slate-950">
      <section className="relative isolate overflow-hidden py-10 sm:py-14 lg:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-cyan-100/70 blur-3xl dark:bg-cyan-500/10" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-teal-100/60 blur-3xl dark:bg-teal-500/10" />
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link
                  href="/"
                  className="rounded-sm underline-offset-4 transition-colors hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 dark:hover:text-sky-200 dark:focus-visible:outline-sky-300"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5 text-slate-400 dark:text-slate-600" />
              </li>
              <li>
                <Link
                  href="/specialists"
                  className="rounded-sm underline-offset-4 transition-colors hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 dark:hover:text-sky-200 dark:focus-visible:outline-sky-300"
                >
                  Find Doctors
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5 text-slate-400 dark:text-slate-600" />
              </li>
              <li aria-current="page" className="max-w-[16rem] truncate font-medium text-slate-700 sm:max-w-xs dark:text-slate-200">
                {doctor.name}
              </li>
            </ol>
          </nav>

          <article className="mt-6 rounded-2xl bg-white p-6 shadow-[2px_8px_30px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.04] sm:p-8 lg:p-10 dark:bg-slate-900 dark:ring-slate-800">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
              <div className="relative mx-auto size-32 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/80 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.35)] sm:mx-0 sm:size-40 lg:size-44 dark:bg-slate-800 dark:ring-slate-700">
                {doctor.image ? (
                  <Image
                    src={doctor.image}
                    alt={`Portrait of ${doctor.name}`}
                    fill
                    priority
                    sizes="(min-width: 1024px) 176px, (min-width: 640px) 160px, 128px"
                    className="object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex size-full items-center justify-center bg-linear-to-br from-teal-50 to-blue-100 text-3xl font-bold text-blue-900 sm:text-4xl dark:from-teal-950 dark:to-blue-950 dark:text-sky-100"
                  >
                    {initialsOf(doctor.name)}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-600/15 dark:bg-teal-950/50 dark:text-teal-300 dark:ring-teal-400/20">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Verified specialist
                </span>

                <h1 className="mt-3 text-2xl leading-tight font-extrabold tracking-tight break-words text-blue-900 sm:text-3xl lg:text-[2.125rem] dark:text-sky-100">
                  {doctor.name}
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base dark:text-slate-300">
                  {doctor.qualifications}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 dark:text-teal-300">
                  <SpecialtyGlyph icon={doctor.specialtyIcon} className="size-4" strokeWidth={1.8} />
                  {doctor.specialtyName}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200 sm:text-sm dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                    <Briefcase className="size-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    {doctor.experienceYears} years of experience
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200 sm:text-sm dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700">
                    <Wallet className="size-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                    ৳{doctor.consultationFee.toLocaleString("en-US")} consultation fee
                  </span>
                </div>
              </div>
            </div>

            {doctor.bio ? (
              <div className="mt-7 border-t border-slate-100 pt-6 sm:mt-8 dark:border-slate-800">
                <h2 className="text-base font-bold text-blue-900 dark:text-sky-100">About {doctor.name}</h2>
                <p className="mt-2.5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-[15px] dark:text-slate-300">
                  {doctor.bio}
                </p>
              </div>
            ) : null}
          </article>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {facts.map(({ label, value, icon }) => (
              <div
                key={label}
                className="flex items-start gap-3.5 rounded-xl bg-white p-5 shadow-[2px_4px_16px_rgba(15,23,42,0.07)] ring-1 ring-slate-900/[0.04] dark:bg-slate-900 dark:ring-slate-800"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300"
                >
                  {icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400 dark:text-slate-500">{label}</p>
                  <p className="mt-0.5 text-sm leading-6 font-semibold break-words text-slate-800 dark:text-slate-200">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Doctor Schedules Section */}
          <DoctorSchedulesSection
            doctorName={doctor.name}
            schedules={schedules}
          />

          <div className="mt-8 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800 dark:hover:text-sky-100 dark:focus-visible:outline-sky-300"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to Home
            </Link>
            <Link
              href="/specialists"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_12px_rgba(13,148,136,0.28)] transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-[2px_10px_20px_rgba(13,148,136,0.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              Find Another Doctor
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
