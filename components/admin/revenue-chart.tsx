"use client";

import React from "react";
import type { MonthlyRevenuePoint } from "@/data/admin";

export function RevenueChart({ data }: { data: MonthlyRevenuePoint[] }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  return (
    <div className="space-y-4">
      <div className="flex h-56 items-end gap-3 pt-4">
        {data.map((point) => {
          const heightPercent = Math.max(
            Math.round((point.revenue / maxRevenue) * 100),
            8
          );
          return (
            <div
              key={point.month}
              className="group flex flex-1 flex-col items-center gap-2"
            >
              <div className="relative flex h-44 w-full items-end justify-center">
                <div className="pointer-events-none absolute -top-7 rounded bg-popover px-2 py-0.5 text-[11px] font-medium text-popover-foreground opacity-0 shadow-sm ring-1 ring-border transition-opacity group-hover:opacity-100">
                  ৳{point.revenue.toLocaleString()}
                </div>
                <div
                  className="w-full max-w-[44px] rounded-t-md bg-primary/80 transition-all duration-300 group-hover:bg-primary"
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-foreground">
                  {point.month}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  {point.appointments} apts
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
