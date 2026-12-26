import Link from "next/link";
import {
  DollarSign,
  Users,
  CalendarCheck,
  Stethoscope,
  ArrowUpRight,
  Clock,
} from "lucide-react";
import {
  type AdminDashboardStats,
  type TopSpecialty as AdminTopSpecialty,
  type AdminTransactionRecord,
} from "@/data/admin";

type AdminMonthlyRevenue = { month: string; revenue: number; appointments: number };
import { API_BASE } from "@/lib/patient-api";
import { serverAuthFetch } from "@/lib/api-server";
import { fetchAdminDoctors } from "@/lib/doctors";
import { RevenueChart } from "@/components/admin/revenue-chart";
import { StatusBadge } from "@/components/admin/status-badge";

export default async function AdminOverviewPage() {
  let stats: AdminDashboardStats = {
    totalRevenue: 0,
    revenueGrowthPercent: 0,
    totalUsers: 0,
    userGrowthPercent: 0,
    activeAppointments: 0,
    appointmentsToday: 0,
    verifiedDoctors: 0,
    pendingApplications: 0,
  };
  let monthlyRevenue: AdminMonthlyRevenue[] = [];
  let topSpecialties: AdminTopSpecialty[] = [];
  let recentTransactions: AdminTransactionRecord[] = [];

  try {
    const res = await serverAuthFetch(`${API_BASE}/api/v1/admin/overview`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        stats = json.data.stats ?? stats;
        monthlyRevenue = (json.data.monthlyRevenue ?? []).map(
          (m: { month: string; revenue: number; bookings?: number; appointments?: number }) => ({
            month: m.month,
            revenue: m.revenue,
            appointments: m.appointments ?? m.bookings ?? 0,
          })
        );
        topSpecialties = json.data.topSpecialties ?? [];
        recentTransactions = json.data.recentTransactions ?? [];
      }
    }
  } catch {
    // Fallback to empty defaults if API is unreachable
  }
  let allDoctors: Awaited<ReturnType<typeof fetchAdminDoctors>> = [];
  try {
    allDoctors = await fetchAdminDoctors();
  } catch {
    allDoctors = [];
  }
  const recentApplications = allDoctors
    .filter((d) => d.verificationStatus === "pending")
    .slice(0, 4);

  const kpis = [
    {
      label: "Total Platform Revenue",
      value: `৳${stats.totalRevenue.toLocaleString()}`,
      meta: `+${stats.revenueGrowthPercent}% vs last month`,
      icon: DollarSign,
    },
    {
      label: "Total Registered Users",
      value: stats.totalUsers.toLocaleString(),
      meta: `+${stats.userGrowthPercent}% new signups`,
      icon: Users,
    },
    {
      label: "Active Appointments",
      value: stats.activeAppointments.toLocaleString(),
      meta: `${stats.appointmentsToday} scheduled today`,
      icon: CalendarCheck,
    },
    {
      label: "Total Verified Doctors",
      value: stats.verifiedDoctors.toLocaleString(),
      meta: `${stats.pendingApplications} pending review`,
      icon: Stethoscope,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Admin Overview</h2>
          <p className="text-sm text-muted-foreground">
            Platform performance, revenue analytics, and pending verifications.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/doctors"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Review Applications
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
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
              <p className="mt-1 text-xs text-muted-foreground">{kpi.meta}</p>
            </div>
          );
        })}
      </div>

      {/* Revenue Chart + Top Specialties */}
      <div className="grid gap-6 lg:grid-cols-7">
        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs lg:col-span-4">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Monthly Revenue</h3>
              <p className="text-xs text-muted-foreground">
                Last 6 months platform consultation revenue (BDT)
              </p>
            </div>
            <StatusBadge label="Live Data" variant="success" />
          </div>
          <RevenueChart data={monthlyRevenue} />
        </div>

        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs lg:col-span-3">
          <div className="mb-4">
            <h3 className="text-base font-semibold">Top Specialties</h3>
            <p className="text-xs text-muted-foreground">
              By appointment volume and revenue share
            </p>
          </div>
          <div className="space-y-4">
            {topSpecialties.map((spec) => (
              <div key={spec.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{spec.name}</span>
                  <span className="text-xs text-muted-foreground">
                    {spec.appointmentsCount} apts · ৳
                    {spec.revenue.toLocaleString()}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${spec.sharePercent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions + Recent Doctor Applications */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">Recent Transactions</h3>
              <p className="text-xs text-muted-foreground">
                Latest payment activity across gateways
              </p>
            </div>
            <Link
              href="/admin/transactions"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentTransactions.map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-lg border border-border/60 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {tx.patient.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {tx.transactionId} · {tx.paymentMethod} ·{" "}
                    {tx.transactionDate}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">
                    ৳{tx.amount.toLocaleString()}
                  </span>
                  <StatusBadge
                    label={tx.paymentStatus}
                    variant={
                      tx.paymentStatus === "Successful"
                        ? "success"
                        : tx.paymentStatus === "Pending"
                          ? "warning"
                          : tx.paymentStatus === "Failed"
                            ? "danger"
                            : "neutral"
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold">
                Recent Doctor Applications
              </h3>
              <p className="text-xs text-muted-foreground">
                Pending license &amp; credential verification
              </p>
            </div>
            <Link
              href="/admin/doctors"
              className="text-xs font-medium text-primary hover:underline"
            >
              Manage doctors
            </Link>
          </div>
          {recentApplications.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No pending doctor applications.
            </p>
          ) : (
            <div className="space-y-3">
              {recentApplications.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-lg border border-border/60 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{doc.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {doc.specialization} · {doc.licenseNumber}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:inline-flex">
                      <Clock className="h-3 w-3" />
                      {doc.applicationDate}
                    </span>
                    <StatusBadge label={doc.verificationStatus} variant="warning" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
