import { headers } from "next/headers";
import { DollarSign, Video, UserCheck, TrendingUp } from "lucide-react";
import { auth } from "@/lib/auth";
import { getDoctorAnalytics } from "@/lib/doctor-db";
import { StatusBadge } from "@/components/admin/status-badge";

export const dynamic = "force-dynamic";

export default async function DoctorAnalyticsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  const doctorId = session?.user?.id ?? "";
  const analytics = doctorId
    ? await getDoctorAnalytics(doctorId)
    : {
        totalEarningsYTD: 0,
        inPersonCount: 0,
        onlineCount: 0,
        completionRate: 0,
        monthlySeries: [],
      };
  const maxEarnings = Math.max(
    ...analytics.monthlySeries.map((m) => m.earnings),
    1
  );

  const cards = [
    {
      label: "Total Earnings (YTD)",
      value: `৳${analytics.totalEarningsYTD.toLocaleString()}`,
      icon: DollarSign,
    },
    {
      label: "In-Person Consultations",
      value: analytics.inPersonCount.toString(),
      icon: UserCheck,
    },
    {
      label: "Online Consultations",
      value: analytics.onlineCount.toString(),
      icon: Video,
    },
    {
      label: "Completion Rate",
      value: `${analytics.completionRate}%`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Analytics &amp; Earnings
        </h2>
        <p className="text-sm text-muted-foreground">
          Monthly consultation volume and net earnings breakdown.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </span>
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-bold">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Monthly Earnings Chart */}
      <div className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xs">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold">Monthly Earnings (BDT)</h3>
            <p className="text-xs text-muted-foreground">
              Last 6 months net consultation revenue
            </p>
          </div>
          <StatusBadge label="Live Data" variant="success" />
        </div>

        <div className="flex h-56 items-end gap-3 pt-4">
          {analytics.monthlySeries.map((point) => {
            const heightPercent = Math.max(
              Math.round((point.earnings / maxEarnings) * 100),
              8
            );
            return (
              <div
                key={point.month}
                className="group flex flex-1 flex-col items-center gap-2"
              >
                <div className="relative flex h-44 w-full items-end justify-center">
                  <div className="pointer-events-none absolute -top-7 rounded bg-popover px-2 py-0.5 text-[11px] font-medium text-popover-foreground opacity-0 shadow-sm ring-1 ring-border transition-opacity group-hover:opacity-100">
                    ৳{point.earnings.toLocaleString()}
                  </div>
                  <div
                    className="w-full max-w-[44px] rounded-t-md bg-primary/80 transition-all duration-300 group-hover:bg-primary"
                    style={{ height: `${heightPercent}%` }}
                  />
                </div>
                <div className="text-center">
                  <p className="text-xs font-medium">{point.month}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {point.consultations} visits
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
