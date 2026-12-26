import type { Metadata } from "next";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Search,
  SearchX,
} from "lucide-react";
import { DoctorCard } from "@/components/home/doctor-card";
import { getSpecialtiesWithCounts, searchDoctors } from "@/lib/catalog";
import type { DoctorSearchResult } from "@/lib/catalog";
import type { Specialty } from "@/lib/specialties";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Find Doctors | HealthHelp",
  description:
    "Browse verified specialists by specialty, hospital or area and find the right doctor for your health needs.",
};

const PAGE_SIZE = 12;

const SPECIALTY_ALIASES: Record<string, string> = {
  cardiology: "cardiologist",
  "gynecology & obstetrics": "gynecologist-obstetrician",
  orthopedics: "orthopedist",
  pediatrics: "pediatrics-neonatologist",
  neurology: "neurologist",
};

type SpecialistsPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    division?: string | string[];
    specialty?: string | string[];
    page?: string | string[];
  }>;
};

type SearchFilters = {
  query: string;
  specialty: string;
  page: number;
};

function firstValue(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function buildHref({ query, specialty, page }: SearchFilters): string {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (specialty) params.set("specialty", specialty);
  if (page > 1) params.set("page", String(page));
  const queryString = params.toString();
  return queryString ? `/specialists?${queryString}` : "/specialists";
}

type PageItem = { kind: "page"; page: number } | { kind: "gap"; after: number };

function buildPageItems(current: number, total: number): PageItem[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => ({ kind: "page", page: index + 1 }));
  }

  const wanted = [...new Set([1, total, current - 1, current, current + 1])]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  wanted.forEach((page, index) => {
    if (index > 0) {
      const previous = wanted[index - 1];
      if (page - previous === 2) items.push({ kind: "page", page: previous + 1 });
      else if (page - previous > 2) items.push({ kind: "gap", after: previous });
    }
    items.push({ kind: "page", page });
  });
  return items;
}

function pillClass(active: boolean) {
  return `inline-flex items-center rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 dark:focus-visible:outline-sky-300 sm:text-[13px] ${
    active
      ? "bg-blue-900 text-white shadow-[2px_4px_10px_rgba(22,65,147,0.28)]"
      : "bg-white/80 text-slate-600 ring-1 ring-slate-200 hover:bg-white hover:text-blue-900 hover:ring-blue-200 dark:bg-slate-900/80 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-sky-100 dark:hover:ring-slate-600"
  }`;
}

const paginationButtonClass =
  "inline-flex size-10 items-center justify-center rounded-lg text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 dark:focus-visible:outline-sky-300";

export default async function SpecialistsPage({ searchParams }: SpecialistsPageProps) {
  const params = await searchParams;
  const division = firstValue(params.division).trim().slice(0, 80);
  const searchQuery = firstValue(params.q).trim().slice(0, 80) || division;
  const rawSpecialty = firstValue(params.specialty).trim().toLowerCase();
  const parsedPage = Number.parseInt(firstValue(params.page), 10);
  const requestedPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  let specialties: Specialty[] = [];
  let activeSpecialty: Specialty | null = null;
  let result: DoctorSearchResult | null = null;
  let loadError = false;

  try {
    specialties = await getSpecialtiesWithCounts();

    const alias = SPECIALTY_ALIASES[rawSpecialty];
    const lookup = alias ?? rawSpecialty;
    activeSpecialty =
      specialties.find((specialty) => specialty.slug === lookup) ??
      specialties.find((specialty) => specialty.name.toLowerCase() === lookup) ??
      null;

    result = await searchDoctors({
      query: searchQuery,
      specialtySlug: activeSpecialty?.slug ?? "",
      page: requestedPage,
      pageSize: PAGE_SIZE,
    });
  } catch (error) {
    console.error("Failed to load the specialists directory:", error);
    loadError = true;
  }

  const activeSpecialtySlug = activeSpecialty?.slug ?? "";

  const retryHref = buildHref({
    query: searchQuery,
    specialty: activeSpecialtySlug,
    page: result?.page ?? requestedPage,
  });

  const firstResult = result && result.total > 0 ? (result.page - 1) * result.pageSize + 1 : 0;
  const lastResult = result && result.total > 0 ? firstResult + result.doctors.length - 1 : 0;

  return (
    <main className="flex-1">
      <section className="relative isolate min-h-[60vh] overflow-hidden bg-[#edf8fa] py-10 sm:py-14 lg:py-16 dark:bg-slate-950">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -top-24 -right-24 size-96 rounded-full bg-cyan-100/70 blur-3xl dark:bg-cyan-500/10" />
          <div className="absolute -bottom-32 -left-24 size-96 rounded-full bg-teal-100/60 blur-3xl dark:bg-teal-500/10" />
        </div>

        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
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
              <li aria-current="page" className="font-medium text-slate-700 dark:text-slate-200">
                Find Doctors
              </li>
            </ol>
          </nav>

          <header className="mt-6 text-center">
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight text-blue-900 sm:text-4xl lg:text-[2.75rem] dark:text-sky-100">
              Find the right doctor for you
            </h1>
            <p className="mt-3 pl-[0.32em] text-[11px] font-semibold tracking-[0.32em] text-teal-600 uppercase sm:text-xs dark:text-teal-400">
              Find Specialists
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-[15px] dark:text-slate-300">
              Search verified specialists by name, hospital or area, or browse by specialty to
              find the care you need.
            </p>
          </header>

          <form
            action="/specialists"
            method="get"
            role="search"
            aria-label="Find doctors"
            className="mt-8 rounded-2xl bg-white p-4 shadow-[2px_8px_28px_rgba(15,23,42,0.1)] ring-1 ring-slate-900/[0.04] sm:p-5 dark:bg-slate-900 dark:ring-slate-800"
          >
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_15rem_auto]">
              <div className="relative">
                <label htmlFor="doctor-search" className="sr-only">
                  Search doctors
                </label>
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
                <input
                  id="doctor-search"
                  name="q"
                  type="search"
                  defaultValue={searchQuery}
                  maxLength={80}
                  placeholder="Doctor name, hospital or area"
                  autoComplete="off"
                  className="h-12 w-full rounded-lg border border-slate-200 bg-slate-50/70 pr-3.5 pl-10 text-sm text-slate-800 transition-colors outline-none placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
                />
              </div>

              <div className="relative">
                <label htmlFor="specialty-filter" className="sr-only">
                  Filter by specialty
                </label>
                <select
                  id="specialty-filter"
                  name="specialty"
                  defaultValue={activeSpecialtySlug}
                  className="h-12 w-full cursor-pointer appearance-none truncate rounded-lg border border-slate-200 bg-slate-50/70 pr-9 pl-3.5 text-sm text-slate-700 transition-colors outline-none focus:border-teal-500 focus:bg-white focus:ring-4 focus:ring-teal-500/10 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-200 dark:focus:bg-slate-950 dark:[&>option]:bg-slate-900"
                >
                  <option value="">All specialties</option>
                  {specialties.map((specialty) => (
                    <option key={specialty.slug} value={specialty.slug}>
                      {specialty.name} ({specialty.doctorCount})
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-slate-500 dark:text-slate-400"
                  aria-hidden="true"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 text-sm font-semibold text-white shadow-[2px_4px_12px_rgba(13,148,136,0.28)] transition-[translate,background-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:bg-teal-700 hover:shadow-[2px_10px_20px_rgba(13,148,136,0.32)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600 active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Search className="size-4" aria-hidden="true" />
                Search
              </button>
            </div>
          </form>

          {specialties.length > 0 ? (
            <nav aria-label="Browse by specialty" className="mt-5">
              <ul className="flex flex-wrap items-center justify-center gap-2">
                <li>
                  <Link
                    href={buildHref({ query: searchQuery, specialty: "", page: 1 })}
                    aria-current={!activeSpecialty ? "true" : undefined}
                    className={pillClass(!activeSpecialty)}
                  >
                    All Specialties
                  </Link>
                </li>
                {specialties.map((specialty) => {
                  const active = activeSpecialty?.slug === specialty.slug;
                  return (
                    <li key={specialty.slug}>
                      <Link
                        href={buildHref({ query: searchQuery, specialty: specialty.slug, page: 1 })}
                        aria-current={active ? "true" : undefined}
                        className={pillClass(active)}
                      >
                        {specialty.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}

          <div className="mt-10">
            {loadError ? (
              <div
                role="alert"
                className="mx-auto flex w-full max-w-lg flex-col items-center rounded-xl border border-red-100 bg-red-50/70 px-6 py-10 text-center dark:border-red-900/60 dark:bg-red-950/40"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400"
                >
                  <RotateCw className="size-6" strokeWidth={1.6} />
                </span>
                <h2 className="mt-4 text-base font-semibold text-slate-900 dark:text-slate-100">
                  Unable to load doctors right now
                </h2>
                <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
                  We couldn&apos;t reach the doctor directory. Please check your connection and try
                  again.
                </p>
                <Link
                  href={retryHref}
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
                >
                  Try again
                </Link>
              </div>
            ) : result && result.total > 0 ? (
              <>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
                    Showing{" "}
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {firstResult}&ndash;{lastResult}
                    </span>{" "}
                    of <span className="font-semibold text-slate-900 dark:text-slate-100">{result.total}</span>{" "}
                    {result.total === 1 ? "doctor" : "doctors"}
                    {activeSpecialty ? (
                      <>
                        {" "}
                        in <span className="font-semibold text-teal-700 dark:text-teal-300">{activeSpecialty.name}</span>
                      </>
                    ) : null}
                    {searchQuery ? (
                      <>
                        {" "}
                        for{" "}
                        <span className="font-semibold text-slate-900 dark:text-slate-100">&ldquo;{searchQuery}&rdquo;</span>
                      </>
                    ) : null}
                  </p>
                  {activeSpecialty || searchQuery ? (
                    <Link
                      href="/specialists"
                      className="self-start rounded-sm text-sm font-semibold text-blue-700 underline-offset-4 transition-colors hover:text-blue-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-900 sm:self-auto dark:text-sky-400 dark:hover:text-sky-200 dark:focus-visible:outline-sky-300"
                    >
                      Clear filters
                    </Link>
                  ) : null}
                </div>

                <ul role="list" className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
                  {result.doctors.map((doctor) => (
                    <li key={doctor.id} className="h-full">
                      <DoctorCard doctor={doctor} />
                    </li>
                  ))}
                </ul>

                {result.totalPages > 1 ? (
                  <nav
                    aria-label="Doctor listings pagination"
                    className="mt-10 flex flex-wrap items-center justify-center gap-2"
                  >
                    {result.page > 1 ? (
                      <Link
                        href={buildHref({
                          query: searchQuery,
                          specialty: activeSpecialtySlug,
                          page: result.page - 1,
                        })}
                        aria-label="Previous page"
                        rel="prev"
                        className={`${paginationButtonClass} bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-900 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-sky-100`}
                      >
                        <ChevronLeft className="size-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span
                        aria-disabled="true"
                        className={`${paginationButtonClass} pointer-events-none bg-white/60 text-slate-300 ring-1 ring-slate-200 dark:bg-slate-900/50 dark:text-slate-600 dark:ring-slate-800`}
                      >
                        <ChevronLeft className="size-4" aria-hidden="true" />
                      </span>
                    )}

                    {buildPageItems(result.page, result.totalPages).map((item) =>
                      item.kind === "gap" ? (
                        <span
                          key={`gap-${item.after}`}
                          aria-hidden="true"
                          className="px-1 text-sm font-semibold text-slate-400 dark:text-slate-500"
                        >
                          &hellip;
                        </span>
                      ) : (
                        <Link
                          key={item.page}
                          href={buildHref({
                            query: searchQuery,
                            specialty: activeSpecialtySlug,
                            page: item.page,
                          })}
                          aria-label={`Page ${item.page}`}
                          aria-current={item.page === result.page ? "page" : undefined}
                          className={`${paginationButtonClass} ${
                            item.page === result.page
                              ? "bg-blue-900 text-white shadow-[2px_4px_10px_rgba(22,65,147,0.28)]"
                              : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-900 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-sky-100"
                          }`}
                        >
                          {item.page}
                        </Link>
                      ),
                    )}

                    {result.page < result.totalPages ? (
                      <Link
                        href={buildHref({
                          query: searchQuery,
                          specialty: activeSpecialtySlug,
                          page: result.page + 1,
                        })}
                        aria-label="Next page"
                        rel="next"
                        className={`${paginationButtonClass} bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-blue-50 hover:text-blue-900 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700 dark:hover:bg-slate-800 dark:hover:text-sky-100`}
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Link>
                    ) : (
                      <span
                        aria-disabled="true"
                        className={`${paginationButtonClass} pointer-events-none bg-white/60 text-slate-300 ring-1 ring-slate-200 dark:bg-slate-900/50 dark:text-slate-600 dark:ring-slate-800`}
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </span>
                    )}
                  </nav>
                ) : null}
              </>
            ) : (
              <div
                role="status"
                className="mx-auto flex w-full max-w-lg flex-col items-center rounded-xl border border-slate-200/80 bg-white px-6 py-12 text-center shadow-[2px_4px_16px_rgba(15,23,42,0.08)] dark:border-slate-800 dark:bg-slate-900"
              >
                <span
                  aria-hidden="true"
                  className="flex size-12 items-center justify-center rounded-full bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400"
                >
                  <SearchX className="size-6" strokeWidth={1.6} />
                </span>
                <h2 className="mt-4 text-lg font-bold text-blue-900 dark:text-sky-100">No doctors found</h2>
                <p className="mt-1.5 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
                  We couldn&apos;t find any doctors matching your search. Try a different name,
                  hospital, area or specialty.
                </p>
                <Link
                  href="/specialists"
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-teal-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-teal-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-600"
                >
                  Clear all filters
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
