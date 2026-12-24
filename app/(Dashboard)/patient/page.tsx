"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  DollarSign,
  ArrowUpRight,
  Stethoscope,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  fetchPatientBookings,
  fetchPatientPayments,
} from "@/lib/patient-api";
import type { PatientAppointment, PatientPayment } from "@/data/patient";
import { StatusBadge } from "@/components/admin/status-badge";

export default function PatientOverviewPage() {
  const { data: session } = useSession();
  const [appointments, setAppointments] = useState<PatientAppointment[]>([]);
  const [payments, setPayments] = useState<PatientPayment[]>([]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    let active = true;
    Promise.all([
      fetchPatientBookings(userId),
      fetchPatientPayments(userId),
    ]).then(([apts, pays]) => {
      if (!active) return;
      setAppointments(apts);
      setPayments(pays);
    });
    return () => {
      active = false;
    };
  }, [session?.user?.id]);

  const stats = {
    totalAppointments: appointments.length,
    upcomingAppointments: appointments.filter(
      (a) => a.status === "Confirmed" || a.status === "Pending"
    ).length,
    completedAppointments: appointments.filter((a) => a.status === "Completed")
      .length,
    cancelledAppointments: appointments.filter((a) => a.status === "Cancelled")
      .length,
    totalAmountSpent: payments.reduce((sum, p) => sum + p.amount, 0),
  };

  const nextAppointment = appointments.find(
    (a) => a.status === "Confirmed" || a.status === "Pending"
  );
  const recentAppointments = appointments.slice(0, 3);
  const recentPayments = payments.slice(0, 3);

  const kpis = [
    {
      label: "Total Appointments",
      value: stats.totalAppointments.toString(),
      icon: Calendar,
    },
    {
      label: "Upcoming",
      value: stats.upcomingAppointments.toString(),
      icon: Clock,
    },
    {
      label: "Completed",
      value: stats.completedAppointments.toString(),
      icon: CheckCircle2,
    },
    {
      label: "Cancelled",
      value: stats.cancelledAppointments.toString(),
      icon: XCircle,
    },
    {
      label: "Total Spent",
      value: `৳${stats.totalAmountSpent.toLocaleString()}`,
      icon: DollarSign,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Patient Overview
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage your upcoming consultations, appointments, and payment
            receipts.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/specialists"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Book Appointment
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/patient/appointments"
            className="inline-flex items-center rounded-lg border border-border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-accent"
          >
            My Appointments
          </Link>
          <Link
            href="/patient/payments"
            className="inline-flex items-center rounded-lg border border-border px-3.5 py-2 text-xs font-medium transition-colors hover:bg-accent"
          >
            Payment History
          </Link>
        </div>
      </div>

      {/* 5 Statistics Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  {kpi.label}
                </span>
                <div className="rounded-lg bg-primary/10 p-1.5 text-primary">
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2.5 text-2xl font-bold">{kpi.value}</p>
            </div>
          );
        })}
      </div>

      {/* Next Upcoming Appointment */}
      {nextAppointment && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Next Upcoming Appointment
              </span>
              <h3 className="flex items-center gap-2 text-lg font-semibold">
                <Stethoscope className="h-4 w-4 text-primary" />
                {nextAppointment.doctorName} —{" "}
                {nextAppointment.doctorSpecialization}
              </h3>
              <p className="text-sm text-muted-foreground">
                {nextAppointment.date} at {nextAppointment.time} ·{" "}
                {nextAppointment.mode} · {nextAppointment.hospitalName}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <StatusBadge
                label={nextAppointment.status}
                variant={
                  nextAppointment.status === "Confirmed" ? "info" : "warning"
                }
              />
              <Link
                href="/patient/appointments"
                className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-accent"
              >
                View Details
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Recent Appointments + Recent Payment Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">Recent Appointments</h3>
            <Link
              href="/patient/appointments"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentAppointments.map((apt) => (
              <div
                key={apt.id}
                className="flex items-center justify-between rounded-lg border border-border/60 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {apt.doctorName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {apt.appointmentId} · {apt.date} · {apt.time}
                  </p>
                </div>
                <StatusBadge
                  label={apt.status}
                  variant={
                    apt.status === "Completed"
                      ? "success"
                      : apt.status === "Confirmed"
                        ? "info"
                        : apt.status === "Pending"
                          ? "warning"
                          : "danger"
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-semibold">Recent Payment Activity</h3>
            <Link
              href="/patient/payments"
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {recentPayments.map((pay) => (
              <div
                key={pay.id}
                className="flex items-center justify-between rounded-lg border border-border/60 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {pay.doctorName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {pay.transactionId} · {pay.paymentMethod} ·{" "}
                    {pay.transactionDate}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-semibold">
                    ৳{pay.amount.toLocaleString()}
                  </span>
                  <StatusBadge
                    label={pay.paymentStatus}
                    variant={
                      pay.paymentStatus === "Successful"
                        ? "success"
                        : pay.paymentStatus === "Pending"
                          ? "warning"
                          : pay.paymentStatus === "Failed"
                            ? "danger"
                            : "neutral"
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
