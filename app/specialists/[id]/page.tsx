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

export const dynamic = "force-dynamic";

type DoctorPageProps = {
  params: Promise<{ id: string }>;
};

type ScheduleItem = {
  _id?: string;
  id?: string;
  doctorId?: string;
  title?: string;
  clinicName: string;
  clinicAddress: string;
  weekdays?: string[];
  startTime: string;
  endTime: string;
  duration?: number;
  maxPatients?: number;
  fee?: number;
  consultationType?: "in_person" | "online" | "both";
  breakStart?: string;
  breakEnd?: string;
  notes?: string;
  isActive?: boolean;
};

function formatTime12h(time24: string): string {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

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

export default async function DoctorProfilePage({ params }: DoctorPageProps) {
  const { id } = await params;
  const [doctor, schedules] = await Promise.all([
    getDoctorByUserIdOrId(id),
    getDoctorSchedules(id),
  ]);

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
    <main className="flex-1 bg-[#edf8fa]">
      <section className="relative isolate overflow-hidden py-10 sm:py-14 lg:py-16">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-cyan-100/70 blur-3xl" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-teal-100/60 blur-3xl" />
        </div>

        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 sm:text-sm">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link
                  href="/"
                  className="rounded-sm underline-offset-4 transition-colors hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
                >
                  Home
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5 text-slate-400" />
              </li>
              <li>
                <Link
                  href="/specialists"
                  className="rounded-sm underline-offset-4 transition-colors hover:text-blue-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
                >
                  Find Doctors
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="size-3.5 text-slate-400" />
              </li>
              <li aria-current="page" className="max-w-[16rem] truncate font-medium text-slate-700 sm:max-w-xs">
                {doctor.name}
              </li>
            </ol>
          </nav>

          <article className="mt-6 rounded-2xl bg-white p-6 shadow-[2px_8px_30px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.04] sm:p-8 lg:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8">
              <div className="relative mx-auto size-32 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/80 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.35)] sm:mx-0 sm:size-40 lg:size-44">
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
                    className="flex size-full items-center justify-center bg-linear-to-br from-teal-50 to-blue-100 text-3xl font-bold text-blue-900 sm:text-4xl"
                  >
                    {initialsOf(doctor.name)}
                  </span>
                )}
              </div>

              <div className="min-w-0 flex-1 text-center sm:text-left">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-600/15">
                  <BadgeCheck className="size-3.5" aria-hidden="true" />
                  Verified specialist
                </span>

                <h1 className="mt-3 text-2xl leading-tight font-extrabold tracking-tight break-words text-blue-900 sm:text-3xl lg:text-[2.125rem]">
                  {doctor.name}
                </h1>
                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                  {doctor.qualifications}
                </p>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700">
                  <SpecialtyGlyph icon={doctor.specialtyIcon} className="size-4" strokeWidth={1.8} />
                  {doctor.specialtyName}
                </p>

                <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start">
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200 sm:text-sm">
                    <Briefcase className="size-4 text-teal-600" aria-hidden="true" />
                    {doctor.experienceYears} years of experience
                  </span>
                  <span className="inline-flex items-center gap-2 rounded-full bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 ring-1 ring-slate-200 sm:text-sm">
                    <Wallet className="size-4 text-teal-600" aria-hidden="true" />
                    ৳{doctor.consultationFee.toLocaleString("en-US")} consultation fee
                  </span>
                </div>
              </div>
            </div>

            {doctor.bio ? (
              <div className="mt-7 border-t border-slate-100 pt-6 sm:mt-8">
                <h2 className="text-base font-bold text-blue-900">About {doctor.name}</h2>
                <p className="mt-2.5 max-w-3xl text-sm leading-7 text-slate-600 sm:text-[15px]">
                  {doctor.bio}
                </p>
              </div>
            ) : null}
          </article>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {facts.map(({ label, value, icon }) => (
              <div
                key={label}
                className="flex items-start gap-3.5 rounded-xl bg-white p-5 shadow-[2px_4px_16px_rgba(15,23,42,0.07)] ring-1 ring-slate-900/[0.04]"
              >
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-700"
                >
                  {icon}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-400">{label}</p>
                  <p className="mt-0.5 text-sm leading-6 font-semibold break-words text-slate-800">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Doctor Schedules Section */}
          <section aria-labelledby="doctor-schedules-heading" className="mt-6">
            <div className="rounded-2xl bg-white p-6 shadow-[2px_8px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] sm:p-8">
              <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="doctor-schedules-heading"
                    className="flex items-center gap-2 text-lg font-bold text-blue-900"
                  >
                    <Calendar className="size-5 text-teal-600" aria-hidden="true" />
                    Available Schedules &amp; Chambers
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                    Consultation hours, chambers, and appointment details for {doctor.name}.
                  </p>
                </div>
                {schedules.length > 0 && (
                  <span className="inline-flex w-fit items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-600/15">
                    {schedules.length} {schedules.length === 1 ? "Session" : "Sessions"} Available
                  </span>
                )}
              </div>

              {schedules.length === 0 ? (
                <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center">
                  <Calendar className="mx-auto size-9 text-slate-400" aria-hidden="true" />
                  <p className="mt-2.5 text-sm font-semibold text-slate-700">
                    No schedules published yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Check back soon for updated consultation hours.
                  </p>
                </div>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {schedules.map((schedule, idx) => {
                    const key = schedule._id ?? schedule.id ?? `sched-${idx}`;
                    const typeLabel =
                      schedule.consultationType === "online"
                        ? "Online"
                        : schedule.consultationType === "both"
                          ? "In-person & Online"
                          : "In-person";

                    return (
                      <div
                        key={key}
                        className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-5 transition-shadow hover:shadow-md"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              {schedule.title && (
                                <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                                  {schedule.title}
                                </p>
                              )}
                              <h3 className="mt-0.5 flex items-center gap-1.5 text-base font-bold text-slate-900">
                                <Building2 className="size-4 shrink-0 text-teal-600" aria-hidden="true" />
                                <span className="truncate">{schedule.clinicName}</span>
                              </h3>
                              <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500">
                                <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                <span>{schedule.clinicAddress}</span>
                              </p>
                            </div>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-600/20">
                              {schedule.consultationType === "online" ? (
                                <Video className="size-3" aria-hidden="true" />
                              ) : (
                                <Stethoscope className="size-3" aria-hidden="true" />
                              )}
                              {typeLabel}
                            </span>
                          </div>

                          {schedule.weekdays && schedule.weekdays.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {schedule.weekdays.map((day) => (
                                <span
                                  key={day}
                                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200/80"
                                >
                                  {day}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-3 text-xs text-slate-600">
                            <div className="flex items-center gap-1.5">
                              <Clock className="size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                              <span className="font-semibold text-slate-800">
                                {formatTime12h(schedule.startTime)} – {formatTime12h(schedule.endTime)}
                              </span>
                            </div>
                            {schedule.duration && (
                              <div className="flex items-center gap-1.5">
                                <Timer className="size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                                <span>{schedule.duration} min / visit</span>
                              </div>
                            )}
                            {schedule.maxPatients && (
                              <div className="flex items-center gap-1.5">
                                <Users className="size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                                <span>Max {schedule.maxPatients} patients</span>
                              </div>
                            )}
                            {schedule.fee !== undefined && (
                              <div className="flex items-center gap-1.5">
                                <Wallet className="size-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                                <span className="font-semibold text-slate-800">
                                  ৳{schedule.fee.toLocaleString("en-US")} BDT
                                </span>
                              </div>
                            )}
                          </div>

                          {(schedule.breakStart || schedule.notes) && (
                            <div className="space-y-1 rounded-lg bg-white/80 px-3 py-2 text-xs text-slate-500 ring-1 ring-slate-200/60">
                              {schedule.breakStart && schedule.breakEnd && (
                                <p className="flex items-center gap-1.5">
                                  <Coffee className="size-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                                  <span>
                                    Break: {formatTime12h(schedule.breakStart)} – {formatTime12h(schedule.breakEnd)}
                                  </span>
                                </p>
                              )}
                              {schedule.notes && <p>{schedule.notes}</p>}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <div className="mt-8 flex flex-col-reverse items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <Link
              href="/"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900"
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
