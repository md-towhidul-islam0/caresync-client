"use client";

import { useState, type ReactNode } from "react";
import Form from "next/form";
import {
  Building,
  ChevronDown,
  Hospital,
  LocateFixed,
  MapPin,
  Search,
  Stethoscope,
  UserRound,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";

type SearchMode = "doctor" | "hospital";

const districtsByDivision: Record<string, string[]> = {
  Dhaka: [
    "Dhaka",
    "Faridpur",
    "Gazipur",
    "Gopalganj",
    "Kishoreganj",
    "Madaripur",
    "Manikganj",
    "Munshiganj",
    "Narayanganj",
    "Narsingdi",
    "Rajbari",
    "Shariatpur",
    "Tangail",
  ],
  Chattogram: [
    "Bandarban",
    "Brahmanbaria",
    "Chandpur",
    "Chattogram",
    "Cox's Bazar",
    "Cumilla",
    "Feni",
    "Khagrachhari",
    "Lakshmipur",
    "Noakhali",
    "Rangamati",
  ],
  Rajshahi: [
    "Bogura",
    "Chapainawabganj",
    "Joypurhat",
    "Naogaon",
    "Natore",
    "Pabna",
    "Rajshahi",
    "Sirajganj",
  ],
  Khulna: [
    "Bagerhat",
    "Chuadanga",
    "Jashore",
    "Jhenaidah",
    "Khulna",
    "Kushtia",
    "Magura",
    "Meherpur",
    "Narail",
    "Satkhira",
  ],
  Barishal: ["Barguna", "Barishal", "Bhola", "Jhalokati", "Patuakhali", "Pirojpur"],
  Sylhet: ["Habiganj", "Moulvibazar", "Sunamganj", "Sylhet"],
  Rangpur: [
    "Dinajpur",
    "Gaibandha",
    "Kurigram",
    "Lalmonirhat",
    "Nilphamari",
    "Panchagarh",
    "Rangpur",
    "Thakurgaon",
  ],
  Mymensingh: ["Jamalpur", "Mymensingh", "Netrokona", "Sherpur"],
};

const divisions = Object.keys(districtsByDivision);

const specialties = [
  "Cardiology",
  "Dermatology",
  "ENT",
  "Gastroenterology",
  "Gynecology & Obstetrics",
  "Medicine",
  "Neurology",
  "Ophthalmology",
  "Orthopedics",
  "Pediatrics",
  "Psychiatry",
  "Surgery",
];

const controlClass =
  "h-7 w-full bg-transparent pr-6 text-sm focus:outline-none disabled:cursor-not-allowed disabled:opacity-70";

function Field({
  id,
  label,
  icon: Icon,
  className = "",
  children,
}: {
  id: string;
  label: string;
  icon: LucideIcon;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`group min-w-0 border-b border-slate-200 pb-2.5 transition-colors focus-within:border-teal-500 dark:border-slate-700 dark:focus-within:border-teal-400 ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm shadow-blue-600/25 transition-shadow group-focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.15)] dark:bg-blue-500 dark:shadow-blue-500/20">
          <Icon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <label
            htmlFor={id}
            className="block text-[13px] leading-5 font-semibold text-slate-900 sm:text-sm dark:text-slate-100"
          >
            {label}
          </label>
          {children}
        </div>
      </div>
    </div>
  );
}

function SelectControl({
  id,
  name,
  value,
  onChange,
  placeholder,
  options,
  disabled,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  options: string[];
  disabled?: boolean;
}) {
  return (
    <div className="relative mt-0.5">
      <select
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        className={`${controlClass} cursor-pointer appearance-none truncate dark:bg-slate-900 ${
          value ? "text-slate-700 dark:text-slate-100" : "text-slate-500 dark:text-slate-400"
        }`}
      >
        <option value="" disabled className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
          {placeholder}
        </option>
        {options.map((option) => (
          <option
            key={option}
            value={option}
            className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
          >
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
        aria-hidden="true"
      />
    </div>
  );
}

const tabClass =
  "inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-[11px] font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:gap-2 sm:px-5 sm:text-sm";

export function HeroSearch() {
  const [mode, setMode] = useState<SearchMode>("doctor");
  const [division, setDivision] = useState("");
  const [district, setDistrict] = useState("");
  const [specialty, setSpecialty] = useState("");

  const handleDivisionChange = (value: string) => {
    setDivision(value);
    setDistrict("");
  };

  return (
    <div className="relative">
      {/* Search type tabs */}
      <div
        role="group"
        aria-label="Search type"
        className="relative z-10 flex items-center gap-2 pl-3 sm:pl-7"
      >
        <button
          type="button"
          aria-pressed={mode === "doctor"}
          onClick={() => setMode("doctor")}
          className={`${tabClass} ${
            mode === "doctor"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/25 dark:bg-blue-500 dark:shadow-blue-500/20"
              : "bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 hover:text-blue-700 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-teal-300"
          }`}
        >
          <UserRoundSearch className="size-3.5 sm:size-4" aria-hidden="true" />
          Search Doctor
        </button>
        <button
          type="button"
          aria-pressed={mode === "hospital"}
          onClick={() => setMode("hospital")}
          className={`${tabClass} ${
            mode === "hospital"
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/25 dark:bg-blue-500 dark:shadow-blue-500/20"
              : "bg-white text-slate-600 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 hover:text-blue-700 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-teal-300"
          }`}
        >
          <Hospital className="size-3.5 sm:size-4" aria-hidden="true" />
          Search Hospital
        </button>
      </div>

      {/* Floating white panel */}
      <div className="-mt-5 rounded-[1.75rem] bg-white px-4 pt-10 pb-5 shadow-[0_28px_80px_-36px_rgba(13,148,136,0.55)] ring-1 ring-slate-900/5 sm:px-7 sm:pb-7 lg:px-9 lg:pb-8 dark:bg-slate-900 dark:shadow-[0_28px_80px_-36px_rgba(45,212,191,0.25)] dark:ring-slate-700/60">
        <Form
          key={mode}
          action="/specialists"
          role="search"
          aria-label={mode === "doctor" ? "Search for a doctor" : "Search for a hospital"}
          className="grid grid-cols-1 gap-x-7 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          <input type="hidden" name="type" value={mode} />

          <Field id="hero-division" label="Division" icon={Building}>
            <SelectControl
              id="hero-division"
              name="division"
              value={division}
              onChange={handleDivisionChange}
              placeholder="Select Division"
              options={divisions}
            />
          </Field>

          <Field id="hero-district" label="District" icon={MapPin}>
            <SelectControl
              id="hero-district"
              name="district"
              value={district}
              onChange={setDistrict}
              placeholder="Select District"
              options={division ? districtsByDivision[division] : []}
              disabled={!division}
            />
          </Field>

          <Field id="hero-area" label="Area" icon={LocateFixed}>
            <input
              id="hero-area"
              name="area"
              type="text"
              placeholder="Select Area"
              autoComplete="off"
              className={`${controlClass} mt-0.5 pr-2 text-slate-700 placeholder:text-slate-500 dark:text-slate-100 dark:placeholder:text-slate-500`}
            />
          </Field>

          {mode === "doctor" ? (
            <>
              <Field id="hero-specialty" label="Specialty" icon={Stethoscope}>
                <SelectControl
                  id="hero-specialty"
                  name="specialty"
                  value={specialty}
                  onChange={setSpecialty}
                  placeholder="Select Specialty"
                  options={specialties}
                />
              </Field>

              <Field id="hero-doctor" label="Doctor" icon={UserRound}>
                <input
                  id="hero-doctor"
                  name="doctor"
                  type="text"
                  placeholder="Doctor Name"
                  autoComplete="off"
                  className={`${controlClass} mt-0.5 pr-2 text-slate-700 placeholder:text-slate-500 dark:text-slate-100 dark:placeholder:text-slate-500`}
                />
              </Field>
            </>
          ) : (
            <Field
              id="hero-hospital"
              label="Hospital"
              icon={Hospital}
              className="sm:col-span-2 lg:col-span-2"
            >
              <input
                id="hero-hospital"
                name="hospital"
                type="text"
                placeholder="Hospital Name"
                autoComplete="off"
                className={`${controlClass} mt-0.5 pr-2 text-slate-700 placeholder:text-slate-500 dark:text-slate-100 dark:placeholder:text-slate-500`}
              />
            </Field>
          )}

          <button
            type="submit"
            className="group/btn mb-2.5 inline-flex h-12 w-full items-center justify-center gap-2.5 self-end rounded-xl bg-teal-600 px-6 text-sm font-semibold text-white shadow-lg shadow-teal-600/25 transition-all hover:bg-teal-700 hover:shadow-xl hover:shadow-teal-600/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 active:translate-y-px sm:text-[15px] lg:col-start-3 lg:row-start-2 dark:bg-teal-500 dark:shadow-teal-500/20 dark:hover:bg-teal-400"
          >
            <Search
              className="size-[18px] transition-transform group-hover/btn:scale-110"
              aria-hidden="true"
            />
            Search
          </button>
        </Form>
      </div>
    </div>
  );
}
