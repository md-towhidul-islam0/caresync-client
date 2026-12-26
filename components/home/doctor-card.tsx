import Image from "next/image";
import Link from "next/link";
import type { TopDoctor } from "@/lib/doctors";

const TITLES = /^(?:(?:assoc\.?|assistant|associate|prof\.?|professor|dr\.?|doctor)\s+)+/i;

function initialsOf(name: string) {
  const parts = name.replace(TITLES, "").split(/\s+/).filter(Boolean);
  const words = parts.length > 1 ? parts : name.split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

function DoctorAvatar({ name, image }: { name: string; image: string | null }) {
  return (
    <span className="relative block size-24 shrink-0 overflow-hidden rounded-full bg-slate-100 ring-1 ring-slate-200/80 sm:size-[6.75rem] dark:bg-slate-800 dark:ring-slate-700">
      {image ? (
        <Image
          src={image}
          alt={`Portrait of ${name}`}
          fill
          sizes="(min-width: 640px) 108px, 96px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05] group-focus-visible:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-full items-center justify-center bg-linear-to-br from-teal-50 to-blue-100 text-lg font-bold text-blue-900 dark:from-teal-950 dark:to-blue-950 dark:text-teal-200"
        >
          {initialsOf(name)}
        </span>
      )}
    </span>
  );
}

type DoctorDetailItemProps = {
  label: string;
  value: string;
};

function DoctorDetailItem({ label, value }: DoctorDetailItemProps) {
  return (
    <div>
      <dt className="text-xs leading-5 text-slate-400 dark:text-slate-400">{label}</dt>
      <dd className="text-[13px] leading-[1.4] text-slate-600 dark:text-slate-300">{value}</dd>
    </div>
  );
}

/** Clickable summary card for a top searched doctor; opens /specialists/[id]. */
export function DoctorCard({ doctor }: { doctor: TopDoctor & { userId?: string; _id?: string } }) {
  const { id, userId, _id, name, qualifications, specialtyName, workplace, workingArea, image } = doctor;

  return (
    <Link
      href={`/specialists/${userId}`}
      className="group flex h-full items-center gap-4 rounded-md bg-white p-5 text-left shadow-[2px_4px_14px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.04] transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[4px_16px_32px_rgba(22,65,147,0.18)] focus-visible:-translate-y-1 focus-visible:shadow-[4px_16px_32px_rgba(22,65,147,0.18)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-900 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:focus-visible:translate-y-0 sm:gap-6 sm:p-6 dark:bg-slate-900 dark:ring-slate-800"
    >
      <DoctorAvatar name={name} image={image} />

      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] leading-snug font-bold tracking-tight text-teal-600 uppercase transition-colors duration-300 group-hover:text-blue-800 group-focus-visible:text-blue-800 motion-reduce:transition-none sm:text-base dark:text-teal-400 dark:group-hover:text-teal-300">
          {name}
        </h3>
        <p className="mt-0.5 text-[13px] leading-5 text-slate-600 dark:text-slate-300">{qualifications}</p>

        <dl className="mt-3 space-y-2">
          <DoctorDetailItem label="Specialties:" value={specialtyName} />
          <DoctorDetailItem label="Working in:" value={workplace} />
          <DoctorDetailItem label="Working Area:" value={workingArea} />
        </dl>
      </div>
    </Link>
  );
}
