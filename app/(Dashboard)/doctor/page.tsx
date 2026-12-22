import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  DollarSign,
  ArrowUpRight,
  Star,
} from "lucide-react";
import {
  getDoctorOverviewStats,
  getDoctorPatients,
  getDoctorSlots,
} from "@/data/doctor";
import { StatusBadge } from "@/components/admin/status-badge";

// TODO: DATABASE INTEGRATION
// Replace mock service calls with server-side MongoDB queries:
// - getDoctorOverviewStats() -> appointments, payments, reviews
// - getDoctorPatients() -> appointments collection
// - getDoctorSlots() -> doctor_schedules collection

export default function DoctorOverviewPage() {
  const stats = getDoctorOverviewStats();
  const upcomingPatients = getDoctorPatients()
    .filter((p) => p.status === "waiting" || p.status === "in_progress")
    .slice(0, 4);
  const openSlots = getDoctorSlots().filter((s) => s.isAvailable).slice(0, 4);

  const kpis = [
    {
      label: "Today's Appointments",
      value: stats.todayAppointments.toString(),
      meta: `${stats.pendingQueue} currently in queue`,
      icon: CalendarCheck,
    },
    {
      label: "Pending Queue",
      value: stats.pendingQueue.toString(),
      meta: "Waiting for consultation",
      icon: Clock,
    },
    {
      label: "Completed (Month)",
      value: stats.completedThisMonth.toString(),
      meta: `${stats.averageRating} ★ (${stats.totalReviews} reviews)`,
      icon: CheckCircle2,
    },
    {
      label: "Monthly Earnings",
      value: `৳${stats.monthlyEarnings.toLocaleString()}`,
      meta: "Net consultation revenue",
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Specialist Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Today&apos;s patient queue, open schedule slots, and monthly
            earnings.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/doctor/patients"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open Patient Queue
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {kpi.label}
                </span>
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold">{kpi.value}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                {kpi.label === "Completed (Month)" && (
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                )}
                {kpi.meta}
              </p>
            </div>
          );
        })}
      </div>

      {/* Active Queue + Open Slots */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Active Patient Queue</h3>
              <p className="text-xs text-muted-foreground">
                Patients waiting or currently in consultation
              </p>
            </div>
            <Link
              href="/doctor/patients"
              className="text-xs font-medium text-primary hover:underline"
            >
              View queue
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingPatients.map((patient) => (
              <div
                key={patient.id}
                className="flex items-center justify-between rounded-lg border border-border/60 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {patient.patientName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {patient.appointmentTime} ·{" "}
                    {patient.type === "online" ? "Online" : "In-Person"} ·{" "}
                    {patient.reason}
                  </p>
                </div>
                <StatusBadge
                  label={patient.status.replace("_", " ")}
                  variant={
                    patient.status === "in_progress" ? "info" : "warning"
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Upcoming Open Slots</h3>
              <p className="text-xs text-muted-foreground">
                Available consultation windows
              </p>
            </div>
            <Link
              href="/doctor/schedule"
              className="text-xs font-medium text-primary hover:underline"
            >
              Manage schedule
            </Link>
          </div>
          <div className="space-y-3">
            {openSlots.map((slot) => (
              <div
                key={slot.id}
                className="flex items-center justify-between rounded-lg border border-border/60 p-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    {slot.date} · {slot.startTime} – {slot.endTime}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {slot.type.replace("_", " ")} consultation
                  </p>
                </div>
                <StatusBadge label="Available" variant="success" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
