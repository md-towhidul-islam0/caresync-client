"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CreditCard, Search, Eye, XCircle } from "lucide-react";
import {
  cancelPatientAppointment,
  type PatientAppointment,
  type PatientAppointmentStatus,
} from "@/data/patient";
import { useSession } from "@/lib/auth-client";
import { fetchPatientBookings } from "@/lib/patient-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";
import { ToastViewport, useToast } from "@/components/ui/toast";

export default function PatientAppointmentsPage() {
  const { data: session } = useSession();
  const [appointments, setAppointments] = useState<PatientAppointment[]>([]);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;
    let active = true;
    fetchPatientBookings(userId).then((data) => {
      if (active) setAppointments(data);
    });
    return () => {
      active = false;
    };
  }, [session?.user?.id]);
  const [tab, setTab] = useState<"all" | "upcoming" | "completed">("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | PatientAppointmentStatus
  >("all");
  const [search, setSearch] = useState("");
  const [selectedApt, setSelectedApt] = useState<PatientAppointment | null>(
    null
  );
  const [cancelTarget, setCancelTarget] = useState<PatientAppointment | null>(
    null
  );
  const { toasts, toast, dismiss } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return appointments.filter((apt) => {
      const matchesTab =
        tab === "all"
          ? true
          : tab === "upcoming"
            ? apt.status === "Pending" || apt.status === "Confirmed"
            : apt.status === "Completed";
      const matchesStatus =
        statusFilter === "all" || apt.status === statusFilter;
      const matchesQuery =
        !q ||
        apt.doctorName.toLowerCase().includes(q) ||
        apt.appointmentId.toLowerCase().includes(q);
      return matchesTab && matchesStatus && matchesQuery;
    });
  }, [appointments, tab, statusFilter, search]);

  // TODO: DATABASE INTEGRATION
  // Collection: appointments
  // Endpoint: PATCH /api/patient/appointments/[id]/cancel
  // Validation: Server must verify ownership (patientId === session.user.id) and status === "Pending".
  const handleConfirmCancel = () => {
    if (!cancelTarget || cancelTarget.status !== "Pending") return;
    setAppointments((prev) =>
      cancelPatientAppointment(prev, cancelTarget.id)
    );
    toast({
      title: "Appointment Cancelled",
      description: `${cancelTarget.appointmentId} has been cancelled.`,
      variant: "success",
    });
    setCancelTarget(null);
  };

  const getStatusVariant = (status: PatientAppointmentStatus) => {
    switch (status) {
      case "Completed":
        return "success";
      case "Confirmed":
        return "info";
      case "Pending":
        return "warning";
      case "Cancelled":
        return "danger";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Appointments</h2>
        <p className="text-sm text-muted-foreground">
          View upcoming and past consultations, or cancel eligible pending
          bookings.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "upcoming", "completed"] as const).map((t) => (
            <Button
              key={t}
              size="sm"
              variant={tab === t ? "default" : "outline"}
              onClick={() => setTab(t)}
              className="capitalize"
            >
              {t}
            </Button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search doctor or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "all" | PatientAppointmentStatus
              )
            }
            className="h-9 rounded-md border border-input bg-background px-3 text-sm"
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Appointments List */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No appointments match your current filters.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((apt) => (
            <div
              key={apt.id}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                    {apt.doctorName.replace("Dr. ", "").charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold">{apt.doctorName}</p>
                    <p className="text-xs text-muted-foreground">
                      {apt.doctorSpecialization} · {apt.hospitalName}
                    </p>
                  </div>
                </div>
                <StatusBadge
                  label={apt.status}
                  variant={getStatusVariant(apt.status)}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/40 p-3 text-xs">
                <div>
                  <span className="text-muted-foreground">Appointment ID</span>
                  <p className="font-mono font-medium">{apt.appointmentId}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Date &amp; Time</span>
                  <p className="font-medium">
                    {apt.date} · {apt.time}
                  </p>
                </div>
                <div>
                  <span className="text-muted-foreground">Mode</span>
                  <p className="font-medium">{apt.mode}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Fee</span>
                  <p className="font-semibold">৳{apt.fee.toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelectedApt(apt)}
                >
                  <Eye className="mr-1.5 h-3.5 w-3.5" />
                  Details
                </Button>
                {apt.status === "Pending" && (
                  <>
                    <Link
                      href={`/patient/bookings/${apt.id}`}
                      className="inline-flex h-8 items-center rounded-md bg-teal-600 px-3 text-xs font-medium text-white transition-colors hover:bg-teal-700"
                    >
                      <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                      Pay Now
                    </Link>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setCancelTarget(apt)}
                    >
                      <XCircle className="mr-1.5 h-3.5 w-3.5" />
                      Cancel
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      <AdminModal
        open={Boolean(selectedApt)}
        onClose={() => setSelectedApt(null)}
        title={selectedApt?.appointmentId ?? "Appointment Details"}
        subtitle={
          selectedApt
            ? `${selectedApt.doctorName} · ${selectedApt.doctorSpecialization}`
            : undefined
        }
        maxWidthClass="max-w-lg"
      >
        {selectedApt && (
          <div className="space-y-3 text-sm">
            <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Hospital / Clinic</p>
                <p className="font-medium">{selectedApt.hospitalName}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Mode</p>
                <p className="font-medium">{selectedApt.mode}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date &amp; Time</p>
                <p className="font-medium">
                  {selectedApt.date} at {selectedApt.time}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Fee</p>
                <p className="font-semibold">
                  ৳{selectedApt.fee.toLocaleString()}
                </p>
              </div>
            </div>
            {selectedApt.notes && (
              <div className="rounded-lg border border-border p-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Notes: </span>
                {selectedApt.notes}
              </div>
            )}
          </div>
        )}
      </AdminModal>

      {/* Cancel Confirmation Modal */}
      <AdminModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title="Cancel Appointment"
        subtitle={
          cancelTarget
            ? `Are you sure you want to cancel ${cancelTarget.appointmentId} with ${cancelTarget.doctorName}?`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={() => setCancelTarget(null)}>
            Keep Appointment
          </Button>
          <Button variant="destructive" onClick={handleConfirmCancel}>
            Confirm Cancellation
          </Button>
        </div>
      </AdminModal>

      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
