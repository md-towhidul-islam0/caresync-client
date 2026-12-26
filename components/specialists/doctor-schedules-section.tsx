"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Coffee,
  MapPin,
  Stethoscope,
  Timer,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToastViewport, useToast } from "@/components/ui/toast";
import { authFetch } from "@/lib/api-client";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type ScheduleItem = {
  _id?: string;
  id?: string;
  doctorId?: string;
  title?: string;
  clinicName: string;
  clinicAddress: string;
  weekdays?: string[];
  startTime: string;
  endTime: string;
  duration?: number;
  maxPatients?: number;
  availableSlots?: number;
  fee?: number;
  consultationType?: "in_person" | "online" | "both";
  breakStart?: string;
  breakEnd?: string;
  notes?: string;
  isActive?: boolean;
};

interface DoctorSchedulesSectionProps {
  doctorName: string;
  schedules: ScheduleItem[];
}

const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function formatTime12h(time24: string): string {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${period}`;
}

function toMinutes(time24: string): number {
  const [h, m] = time24.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return -1;
  return h * 60 + m;
}

function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function getUpcomingDates(weekdays?: string[], limit = 6) {
  const allowed = new Set((weekdays ?? []).map((d) => d.toLowerCase()));
  const dates: { value: string; label: string; dayName: string }[] = [];
  const cursor = new Date();

  for (let i = 0; i < 21 && dates.length < limit; i++) {
    const d = new Date(cursor);
    d.setDate(cursor.getDate() + i);
    const dayName = WEEKDAY_NAMES[d.getDay()];
    if (allowed.size === 0 || allowed.has(dayName.toLowerCase())) {
      const value = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      dates.push({ value, label, dayName: dayName.slice(0, 3) });
    }
  }
  return dates;
}

function generateTimeSlots(
  startTime: string,
  endTime: string,
  duration = 30,
  breakStart?: string,
  breakEnd?: string
): string[] {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  const step = duration > 0 ? duration : 30;
  if (start < 0 || end <= start) return [];

  const bStart = breakStart ? toMinutes(breakStart) : -1;
  const bEnd = breakEnd ? toMinutes(breakEnd) : -1;

  const slots: string[] = [];
  for (let t = start; t + step <= end; t += step) {
    const inBreak = bStart >= 0 && bEnd > bStart && t >= bStart && t < bEnd;
    if (!inBreak) {
      slots.push(fromMinutes(t));
    }
  }
  return slots;
}

export function DoctorSchedulesSection({
  doctorName,
  schedules,
}: DoctorSchedulesSectionProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const { toasts, toast, dismiss } = useToast();

  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleItem | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [paidSlots, setPaidSlots] = useState<string[]>([]);
  const [patientPhone, setPatientPhone] = useState<string>("");
  const [consultationType, setConsultationType] = useState<"in_person" | "online">("in_person");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const upcomingDates = useMemo(
    () => (selectedSchedule ? getUpcomingDates(selectedSchedule.weekdays) : []),
    [selectedSchedule]
  );

  const timeSlots = useMemo(() => {
    if (!selectedSchedule) return [];
    return generateTimeSlots(
      selectedSchedule.startTime,
      selectedSchedule.endTime,
      selectedSchedule.duration,
      selectedSchedule.breakStart,
      selectedSchedule.breakEnd
    );
  }, [selectedSchedule]);

  const openScheduleModal = (schedule: ScheduleItem) => {
    const dates = getUpcomingDates(schedule.weekdays);
    const slots = generateTimeSlots(
      schedule.startTime,
      schedule.endTime,
      schedule.duration,
      schedule.breakStart,
      schedule.breakEnd
    );
    setSelectedSchedule(schedule);
    setSelectedDate(dates[0]?.value ?? "");
    setSelectedTime(slots[0] ?? "");
    setPaidSlots([]);
    setConsultationType(
      schedule.consultationType === "online" ? "online" : "in_person"
    );
    setBookingConfirmed(false);
  };

  const closeScheduleModal = () => {
    setSelectedSchedule(null);
    setPaidSlots([]);
    setBookingConfirmed(false);
  };

  useEffect(() => {
    const scheduleId = selectedSchedule?._id || selectedSchedule?.id;
    if (!scheduleId || !selectedDate) {
      setPaidSlots([]);
      return;
    }

    let active = true;
    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    fetch(
      `${apiBase}/api/v1/booking/slots?scheduleId=${encodeURIComponent(scheduleId)}&appointmentDate=${encodeURIComponent(selectedDate)}`
    )
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const slots: string[] = Array.isArray(json?.data) ? json.data : [];
        setPaidSlots(slots);
        setSelectedTime((prev) => {
          if (prev && !slots.includes(prev)) return prev;
          return timeSlots.find((s) => !slots.includes(s)) ?? "";
        });
      })
      .catch(() => {
        if (active) setPaidSlots([]);
      });

    return () => {
      active = false;
    };
  }, [selectedSchedule, selectedDate, timeSlots]);

  const hasAvailableSlots = (schedule: ScheduleItem) => {
    if (typeof schedule.availableSlots === "number") {
      return schedule.availableSlots > 0;
    }
    if (typeof schedule.maxPatients === "number") {
      return schedule.maxPatients > 0;
    }
    return true;
  };

  const handleBookAppointment = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!selectedSchedule || !hasAvailableSlots(selectedSchedule) || isSubmitting) return;

    if (!session?.user) {
      router.push("/sign-in");
      return;
    }

    if (!selectedDate || !selectedTime) {
      toast({
        title: "Select date & time",
        description: "Please choose an available appointment date and time.",
        variant: "info",
      });
      return;
    }

    if (!patientPhone.trim() || patientPhone.trim().length < 6) {
      toast({
        title: "Phone number required",
        description: "Please enter a valid contact phone number.",
        variant: "info",
      });
      return;
    }

    const scheduleId = selectedSchedule._id || selectedSchedule.id;
    if (!scheduleId) {
      toast({
        title: "Invalid schedule",
        description: "Schedule identifier is missing.",
        variant: "info",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await authFetch(`${apiBase}/api/v1/booking`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          scheduleId,
          appointmentDate: selectedDate,
          startTime: selectedTime,
          patientId: session.user.id,
          patientName: session.user.name,
          patientEmail: session.user.email,
          patientPhone: patientPhone.trim(),
          consultationType,
          paymentMethod: "stripe",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.success || !json?.data?._id) {
        toast({
          title: "Booking failed",
          description: json?.message || "Could not create booking.",
          variant: "info",
        });
        return;
      }

      closeScheduleModal();
      router.push(`/patient/bookings/${json.data._id}`);
    } catch {
      toast({
        title: "Network error",
        description: "Failed to connect to the booking service.",
        variant: "info",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section aria-labelledby="doctor-schedules-heading" className="mt-6">
        <div className="rounded-2xl bg-white p-6 shadow-[2px_8px_30px_rgba(15,23,42,0.08)] ring-1 ring-slate-900/[0.04] sm:p-8 dark:bg-slate-900 dark:shadow-[2px_8px_30px_rgba(0,0,0,0.35)] dark:ring-slate-800">
          <div className="flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
            <div>
              <h2
                id="doctor-schedules-heading"
                className="flex items-center gap-2 text-lg font-bold text-blue-900 dark:text-sky-100"
              >
                <Calendar className="size-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                Available Schedules &amp; Chambers
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                Click any chamber session below to view details and book an appointment with{" "}
                {doctorName}.
              </p>
            </div>
            {schedules.length > 0 && (
              <span className="inline-flex w-fit items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-600/15 dark:bg-teal-950/40 dark:text-teal-300 dark:ring-teal-400/20">
                {schedules.length} {schedules.length === 1 ? "Session" : "Sessions"} Available
              </span>
            )}
          </div>

          {schedules.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-800/50">
              <Calendar className="mx-auto size-9 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              <p className="mt-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200">
                No schedules published yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Check back soon for updated consultation hours.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {schedules.map((schedule, idx) => {
                const key = schedule._id ?? schedule.id ?? `sched-${idx}`;
                const typeLabel =
                  schedule.consultationType === "online"
                    ? "Online"
                    : schedule.consultationType === "both"
                      ? "In-person & Online"
                      : "In-person";
                const slotsOk = hasAvailableSlots(schedule);

                return (
                  <div
                    key={key}
                    role="button"
                    tabIndex={0}
                    onClick={() => openScheduleModal(schedule)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openScheduleModal(schedule);
                      }
                    }}
                    className="group flex cursor-pointer flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/50 p-5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-white hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-teal-700 dark:hover:bg-slate-800"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {schedule.title && (
                            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                              {schedule.title}
                            </p>
                          )}
                          <h3 className="mt-0.5 flex items-center gap-1.5 text-base font-bold text-slate-900 group-hover:text-teal-700 dark:text-slate-100 dark:group-hover:text-teal-300">
                            <Building2
                              className="size-4 shrink-0 text-teal-600 dark:text-teal-400"
                              aria-hidden="true"
                            />
                            <span className="truncate">{schedule.clinicName}</span>
                          </h3>
                          <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin
                              className="mt-0.5 size-3.5 shrink-0 text-slate-400 dark:text-slate-500"
                              aria-hidden="true"
                            />
                            <span>{schedule.clinicAddress}</span>
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-teal-700 ring-1 ring-teal-600/20 dark:bg-slate-900 dark:text-teal-300 dark:ring-teal-400/20">
                          {schedule.consultationType === "online" ? (
                            <Video className="size-3" aria-hidden="true" />
                          ) : (
                            <Stethoscope className="size-3" aria-hidden="true" />
                          )}
                          {typeLabel}
                        </span>
                      </div>

                      {schedule.weekdays && schedule.weekdays.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {schedule.weekdays.map((day) => (
                            <span
                              key={day}
                              className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 ring-1 ring-slate-200/80 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
                            >
                              {day}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2.5 border-t border-slate-200/70 pt-3 text-xs text-slate-600 dark:border-slate-700/70 dark:text-slate-400">
                        <div className="flex items-center gap-1.5">
                          <Clock className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {formatTime12h(schedule.startTime)} – {formatTime12h(schedule.endTime)}
                          </span>
                        </div>
                        {schedule.duration && (
                          <div className="flex items-center gap-1.5">
                            <Timer className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                            <span>{schedule.duration} min / visit</span>
                          </div>
                        )}
                        {typeof schedule.maxPatients === "number" && (
                          <div className="flex items-center gap-1.5">
                            <Users className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                            <span>Max {schedule.maxPatients} patients</span>
                          </div>
                        )}
                        {typeof schedule.fee === "number" && (
                          <div className="flex items-center gap-1.5">
                            <Wallet className="size-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                            <span className="font-semibold text-slate-900 dark:text-slate-100">
                              ৳{schedule.fee}
                            </span>
                          </div>
                        )}
                      </div>

                      {typeof schedule.availableSlots === "number" && (
                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-1.5 text-xs ring-1 ring-slate-200/70 dark:bg-slate-900 dark:ring-slate-700">
                          <span className="text-slate-500 dark:text-slate-400">Available Slots</span>
                          <span
                            className={cn(
                              "font-semibold",
                              slotsOk ? "text-teal-700 dark:text-teal-300" : "text-rose-600 dark:text-rose-400"
                            )}
                          >
                            {slotsOk ? `${schedule.availableSlots} left` : "No Slots Available"}
                          </span>
                        </div>
                      )}

                      {(schedule.breakStart && schedule.breakEnd) || schedule.notes ? (
                        <div className="space-y-1 border-t border-slate-200/70 pt-2.5 text-xs text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                          {schedule.breakStart && schedule.breakEnd && (
                            <p className="flex items-center gap-1.5">
                              <Coffee className="size-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
                              Break: {formatTime12h(schedule.breakStart)} –{" "}
                              {formatTime12h(schedule.breakEnd)}
                            </p>
                          )}
                          {schedule.notes && (
                            <p className="line-clamp-2 text-slate-600 dark:text-slate-400">{schedule.notes}</p>
                          )}
                        </div>
                      ) : null}
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-semibold text-teal-700 dark:border-slate-700/70 dark:text-teal-300">
                      <span>{slotsOk ? "View Details & Book" : "View Details"}</span>
                      <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Schedule Details & Booking Modal */}
      {selectedSchedule && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={closeScheduleModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="schedule-modal-title"
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl ring-1 ring-slate-900/10 animate-in zoom-in-95 duration-150 dark:bg-slate-900 dark:ring-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                {selectedSchedule.title && (
                  <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                    {selectedSchedule.title}
                  </p>
                )}
                <h3
                  id="schedule-modal-title"
                  className="mt-0.5 flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  <Building2 className="size-5 text-teal-600 dark:text-teal-400" />
                  {selectedSchedule.clinicName}
                </h3>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="mt-0.5 size-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
                  <span>{selectedSchedule.clinicAddress}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={closeScheduleModal}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="Close schedule details"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/60">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Consultation Hours</p>
                  <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                    {formatTime12h(selectedSchedule.startTime)} –{" "}
                    {formatTime12h(selectedSchedule.endTime)}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Consultation Fee</p>
                  <p className="mt-0.5 font-bold text-teal-700 dark:text-teal-300">
                    {typeof selectedSchedule.fee === "number"
                      ? `৳${selectedSchedule.fee}`
                      : "Contact clinic"}
                  </p>
                </div>
                {selectedSchedule.duration && (
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Visit Duration</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {selectedSchedule.duration} mins
                    </p>
                  </div>
                )}
                {typeof selectedSchedule.maxPatients === "number" && (
                  <div>
                    <p className="text-slate-500 dark:text-slate-400">Max Patients</p>
                    <p className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                      {selectedSchedule.maxPatients} per session
                    </p>
                  </div>
                )}
              </div>

              {selectedSchedule.notes && (
                <p className="rounded-lg border border-slate-200/80 bg-slate-50/50 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
                  {selectedSchedule.notes}
                </p>
              )}

              {bookingConfirmed ? (
                <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-center dark:border-teal-800 dark:bg-teal-950/40">
                  <CheckCircle2 className="mx-auto size-8 text-teal-600 dark:text-teal-400" />
                  <p className="mt-2 text-sm font-bold text-teal-900 dark:text-teal-100">
                    Appointment Slot Selected
                  </p>
                  <p className="mt-1 text-xs text-teal-800 dark:text-teal-200">
                    {selectedSchedule.clinicName} • {selectedDate} at{" "}
                    {formatTime12h(selectedTime)}
                  </p>
                </div>
              ) : (
                <>
                  {/* Date Picker */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Select Appointment Date
                    </label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {upcomingDates.map((d) => (
                        <button
                          key={d.value}
                          type="button"
                          onClick={() => setSelectedDate(d.value)}
                          className={cn(
                            "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                            selectedDate === d.value
                              ? "border-teal-600 bg-teal-600 text-white"
                              : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-600"
                          )}
                        >
                          {d.dayName}, {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time Picker */}
                  <div>
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Select Time Slot
                    </label>
                    <div className="mt-2 flex max-h-36 flex-wrap gap-2 overflow-y-auto">
                      {timeSlots.map((slot) => {
                        const isPaid = paidSlots.includes(slot);
                        return (
                          <button
                            key={slot}
                            type="button"
                            disabled={isPaid}
                            onClick={() => !isPaid && setSelectedTime(slot)}
                            title={isPaid ? "Already booked & paid" : undefined}
                            className={cn(
                              "rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                              isPaid
                                ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 line-through opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500"
                                : selectedTime === slot
                                  ? "border-teal-600 bg-teal-600 text-white"
                                  : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-600"
                            )}
                          >
                            {formatTime12h(slot)}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Consultation Type (when schedule supports both) */}
                  {selectedSchedule.consultationType === "both" && (
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Consultation Type
                      </label>
                      <div className="mt-2 flex gap-2">
                        {(["in_person", "online"] as const).map((type) => (
                          <button
                            key={type}
                            type="button"
                            onClick={() => setConsultationType(type)}
                            className={cn(
                              "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                              consultationType === type
                                ? "border-teal-600 bg-teal-600 text-white"
                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-teal-600"
                            )}
                          >
                            {type === "in_person" ? "In-person" : "Online"}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Patient Phone */}
                  <div>
                    <label
                      htmlFor="booking-patient-phone"
                      className="text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      Contact Phone Number <span className="text-rose-500 dark:text-rose-400">*</span>
                    </label>
                    <input
                      id="booking-patient-phone"
                      type="tel"
                      value={patientPhone}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      placeholder="e.g. +880 1712-345678"
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-teal-600 focus:ring-1 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
                    />
                  </div>
                </>
              )}

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Button type="button" variant="outline" onClick={closeScheduleModal}>
                  Close
                </Button>
                {!bookingConfirmed && (
                  <Button
                    type="button"
                    disabled={!hasAvailableSlots(selectedSchedule) || isSubmitting}
                    onClick={handleBookAppointment}
                    className="bg-teal-600 text-white hover:bg-teal-700"
                  >
                    {isSubmitting
                      ? "Booking..."
                      : hasAvailableSlots(selectedSchedule)
                        ? "Book Appointment"
                        : "No Slots Available"}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </>
  );
}
