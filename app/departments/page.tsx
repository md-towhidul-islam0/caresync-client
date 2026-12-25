import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { SpecialtyGlyph } from "@/lib/specialties";

export const dynamic = "force-dynamic";

interface DepartmentItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  doctorCount: number;
}

async function fetchDepartments(): Promise<DepartmentItem[]> {
  const apiBase =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  try {
    const res = await fetch(`${apiBase}/api/v1/department`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      success?: boolean;
      data?: DepartmentItem[];
    };
    return Array.isArray(json.data) ? json.data : [];
  } catch (error) {
    console.error("Failed to fetch departments from backend:", error);
    return [];
  }
}

export default async function DepartmentsPage() {
  const departments = await fetchDepartments();

  return (
    <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Stethoscope className="h-3.5 w-3.5" />
            Medical Departments
          </span>
          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Browse Specialists by Department
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Explore our clinical departments and connect with verified doctors
            for in-person or online consultations.
          </p>
        </div>
        <Link
          href="/specialists"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          View all specialists
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {departments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
          <Stethoscope className="mx-auto h-10 w-10 text-muted-foreground/60" />
          <h2 className="mt-4 text-lg font-semibold">
            No departments available
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Please ensure the backend server is running and departments are
            configured in the database.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Link
              key={dept.id}
              href={`/specialists?specialty=${encodeURIComponent(dept.slug)}`}
              className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xs transition-all hover:border-primary/40 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <SpecialtyGlyph icon={dept.icon} className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    {dept.doctorCount}{" "}
                    {dept.doctorCount === 1 ? "Doctor" : "Doctors"}
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-semibold group-hover:text-primary">
                  {dept.name}
                </h2>
                <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                  {dept.description ||
                    "Consult with experienced specialists in this department."}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-1.5 text-xs font-medium text-primary">
                Find specialists
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
