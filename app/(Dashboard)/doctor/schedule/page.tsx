"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Edit3,
  FileText,
  Loader2,
  MapPin,
  Plus,
  Stethoscope,
  Timer,
  Trash2,
  Users,
  Video,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToastViewport, useToast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";

// ============================================================================
// Types & Constants (Ready for future backend API integration)
// ============================================================================

type Weekday =
  | "Saturday"
  | "Sunday"
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday";

type ConsultationType = "in_person" | "online" | "both";
type AppointmentDuration = 15 | 20 | 30 | 45 | 60;

export interface DoctorSchedule {
  id: string;
  doctorId?: string;
  doctorName?: string;
  title?: string;
  clinicName: string;
  clinicAddress: string;
  weekdays: Weekday[];
  startTime: string;
  endTime: string;
  duration: AppointmentDuration;
  maxPatients: number;
  fee: number;
  consultationType: ConsultationType;
  breakStart?: string;
  breakEnd?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

const WEEKDAYS: { label: string; value: Weekday }[] = [
  { label: "Sat", value: "Saturday" },
  { label: "Sun", value: "Sunday" },
  { label: "Mon", value: "Monday" },
  { label: "Tue", value: "Tuesday" },
  { label: "Wed", value: "Wednesday" },
  { label: "Thu", value: "Thursday" },
  { label: "Fri", value: "Friday" },
];

const DURATIONS: AppointmentDuration[] = [15, 20, 30, 45, 60];

const PRESET_CLINICS: { name: string; address: string }[] = [
  {
    name: "Square Hospital",
    address: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, Panthapath, Dhaka",
  },
  {
    name: "Labaid Specialized Hospital",
    address: "House 06, Road 04, Dhanmondi, Dhaka",
  },
  {
    name: "Evercare Hospital Dhaka",
    address: "Plot 81, Block E, Bashundhara R/A, Dhaka",
  },
  {
    name: "Popular Diagnostic Centre",
    address: "House 16, Road 2, Dhanmondi, Dhaka",
  },
  {
    name: "Telemedicine / Virtual Clinic",
    address: "Online Video Consultation",
  },
];

const INITIAL_MOCK_SCHEDULES: DoctorSchedule[] = [
  {
    id: "sched-1",
    title: "Morning Cardiology OPD",
    clinicName: "Square Hospital",
    clinicAddress: "18/F, Bir Uttam Qazi Nuruzzaman Sarak, Panthapath, Dhaka",
    weekdays: ["Saturday", "Monday", "Wednesday"],
    startTime: "09:00",
    endTime: "13:00",
    duration: 20,
    maxPatients: 12,
    fee: 1500,
    consultationType: "in_person",
    breakStart: "11:00",
    breakEnd: "11:20",
    notes: "Please bring previous ECG and lipid profile reports.",
    isActive: true,
    createdAt: "2026-12-20T09:00:00Z",
  },
  {
    id: "sched-2",
    title: "Evening Telemedicine Session",
    clinicName: "Telemedicine / Virtual Clinic",
    clinicAddress: "Online Video Consultation",
    weekdays: ["Sunday", "Tuesday", "Thursday"],
    startTime: "18:00",
    endTime: "21:00",
    duration: 15,
    maxPatients: 10,
    fee: 1000,
    consultationType: "online",
    notes: "Follow-up consultations and prescription reviews.",
    isActive: true,
    createdAt: "2026-12-21T14:30:00Z",
  },
];

const CONSULTATION_TYPE_LABELS: Record<ConsultationType, string> = {
  in_person: "In-person",
  online: "Online",
  both: "Both",
};

// ============================================================================
// Helper Functions
// ============================================================================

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

// ============================================================================
// Main Component
// ============================================================================

export default function DoctorSchedulePage() {
  const { data: session, isPending: isSessionPending } = useSession();
  const { toasts, toast, dismiss } = useToast();

  const user = session?.user as
    | { isVerified?: boolean; verificationStatus?: string }
    | undefined;
  const isVerified =
    user?.isVerified === true || user?.verificationStatus === "approved";

  // TODO: DATABASE INTEGRATION — Replace with GET /api/doctor/schedule
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Edit & Delete state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DoctorSchedule | null>(null);

  // Form state
  const [title, setTitle] = useState("");
  const [selectedClinicOption, setSelectedClinicOption] = useState(
    PRESET_CLINICS[0].name
  );
  const [customClinicName, setCustomClinicName] = useState("");
  const [clinicAddress, setClinicAddress] = useState(PRESET_CLINICS[0].address);
  const [weekdays, setWeekdays] = useState<Weekday[]>(["Saturday", "Monday"]);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("13:00");
  const [duration, setDuration] = useState<AppointmentDuration>(30);
  const [maxPatients, setMaxPatients] = useState("15");
  const [fee, setFee] = useState("1200");
  const [consultationType, setConsultationType] =
    useState<ConsultationType>("in_person");
  const [breakStart, setBreakStart] = useState("");
  const [breakEnd, setBreakEnd] = useState("");
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch schedules from GET /api/v1/schedule/getschedule
  useEffect(() => {
    if (isSessionPending) return;

    const fetchSchedules = async () => {
      try {
        const apiBase =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const res = await fetch(`${apiBase}/api/v1/schedule/getschedule`, {
          credentials: "include",
        });
        const data = await res.json();
        const rawList = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : null;
        if (res.ok && rawList) {
          const doctorId = session?.user?.id;
          const filtered = doctorId
            ? rawList.filter(
                (item: DoctorSchedule & { _id?: string }) =>
                  item.doctorId === doctorId
              )
            : rawList;

          const mapped: DoctorSchedule[] = filtered.map(
            (item: DoctorSchedule & { _id?: string }) => ({
              ...item,
              id: item.id ?? item._id ?? `sched-${Date.now()}`,
              doctorName: item.doctorName ?? session?.user?.name ?? undefined,
            })
          );
          setSchedules(mapped);
        }
      } catch {
        // Keep empty list or show toast on fetch error
      } finally {
        setIsLoading(false);
      }
    };

    fetchSchedules();
  }, [isSessionPending, session?.user?.id, session?.user?.name]);

  const resolvedClinicName = useMemo(() => {
    return selectedClinicOption === "__custom__"
      ? customClinicName.trim()
      : selectedClinicOption;
  }, [selectedClinicOption, customClinicName]);

  const handleClinicSelectChange = (value: string) => {
    setSelectedClinicOption(value);
    if (value !== "__custom__") {
      const preset = PRESET_CLINICS.find((c) => c.name === value);
      if (preset) {
        setClinicAddress(preset.address);
      }
    } else {
      setClinicAddress("");
    }
  };

  const toggleWeekday = (day: Weekday) => {
    setWeekdays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSelectedClinicOption(PRESET_CLINICS[0].name);
    setCustomClinicName("");
    setClinicAddress(PRESET_CLINICS[0].address);
    setWeekdays(["Saturday", "Monday"]);
    setStartTime("09:00");
    setEndTime("13:00");
    setDuration(30);
    setMaxPatients("15");
    setFee("1200");
    setConsultationType("in_person");
    setBreakStart("");
    setBreakEnd("");
    setNotes("");
    setFormError(null);
  };

  const handleStartEdit = (schedule: DoctorSchedule) => {
    setEditingId(schedule.id);
    setTitle(schedule.title ?? "");

    const isPreset = PRESET_CLINICS.some((c) => c.name === schedule.clinicName);
    if (isPreset) {
      setSelectedClinicOption(schedule.clinicName);
      setCustomClinicName("");
    } else {
      setSelectedClinicOption("__custom__");
      setCustomClinicName(schedule.clinicName);
    }

    setClinicAddress(schedule.clinicAddress);
    setWeekdays(schedule.weekdays);
    setStartTime(schedule.startTime);
    setEndTime(schedule.endTime);
    setDuration(schedule.duration);
    setMaxPatients(String(schedule.maxPatients));
    setFee(String(schedule.fee));
    setConsultationType(schedule.consultationType);
    setBreakStart(schedule.breakStart ?? "");
    setBreakEnd(schedule.breakEnd ?? "");
    setNotes(schedule.notes ?? "");
    setFormError(null);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateForm = (): string | null => {
    if (!resolvedClinicName) {
      return "Please select or enter a clinic name.";
    }
    if (!clinicAddress.trim()) {
      return "Please enter the clinic address.";
    }

    if (weekdays.length === 0) {
      return "Please select at least one weekday.";
    }
    if (!startTime || !endTime) {
      return "Please provide both start time and end time.";
    }
    if (endTime <= startTime) {
      return "End time must be later than start time.";
    }

    const parsedMaxPatients = Number(maxPatients);
    if (!Number.isInteger(parsedMaxPatients) || parsedMaxPatients <= 0) {
      return "Maximum patients must be a positive whole number.";
    }

    const parsedFee = Number(fee);
    if (Number.isNaN(parsedFee) || parsedFee < 0) {
      return "Consultation fee must be 0 or greater.";
    }

    if ((breakStart && !breakEnd) || (!breakStart && breakEnd)) {
      return "Please provide both break start and break end times, or leave both empty.";
    }
    if (breakStart && breakEnd) {
      if (breakEnd <= breakStart) {
        return "Break end time must be later than break start time.";
      }
      if (breakStart < startTime || breakEnd > endTime) {
        return "Break time must fall within the schedule start and end time.";
      }
    }

    // Prevent duplicate schedule entries
    const isDuplicate = schedules.some(
      (s) =>
        s.id !== editingId &&
        s.clinicName.toLowerCase() === resolvedClinicName.toLowerCase() &&
        s.startTime === startTime &&
        s.endTime === endTime &&
        s.weekdays.some((d) => weekdays.includes(d))
    );
    if (isDuplicate) {
      return `A schedule for ${resolvedClinicName} (${formatTime12h(
        startTime
      )} - ${formatTime12h(endTime)}) already exists on one of the selected weekdays.`;
    }

    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!isVerified) {
      const msg =
        "Only verified doctors can add or update schedules. Please complete your verification first.";
      setFormError(msg);
      toast({
        title: "Verification Required",
        description: msg,
        variant: "info",
      });
      return;
    }

    const validationError = validateForm();
    if (validationError) {
      setFormError(validationError);
      toast({
        title: "Validation Error",
        description: validationError,
        variant: "info",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      if (editingId) {
        const updatedFields = {
          title: title.trim() || undefined,
          clinicName: resolvedClinicName,
          clinicAddress: clinicAddress.trim(),
          weekdays,
          startTime,
          endTime,
          duration,
          maxPatients: Number(maxPatients),
          fee: Number(fee),
          consultationType,
          breakStart: breakStart || undefined,
          breakEnd: breakEnd || undefined,
          notes: notes.trim() || undefined,
        };
        const res = await fetch(`${apiBase}/api/v1/schedule/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(updatedFields),
        });
        if (!res.ok) {
          throw new Error("Failed to update schedule");
        }
        setSchedules((prev) =>
          prev.map((s) =>
            s.id === editingId
              ? {
                  ...s,
                  ...updatedFields,
                }
              : s
          )
        );
        toast({
          title: "Schedule updated",
          description: `${resolvedClinicName} schedule has been updated.`,
          variant: "success",
        });
      } else {
        const payload = {
          doctorId: session?.user?.id,
          doctorName: session?.user?.name ?? undefined,
          title: title.trim() || undefined,
          clinicName: resolvedClinicName,
          clinicAddress: clinicAddress.trim(),
          weekdays,
          startTime,
          endTime,
          duration,
          maxPatients: Number(maxPatients),
          fee: Number(fee),
          consultationType,
          breakStart: breakStart || undefined,
          breakEnd: breakEnd || undefined,
          notes: notes.trim() || undefined,
          isActive: true,
        };

        const res = await fetch(`${apiBase}/api/v1/schedule`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || "Failed to save schedule");
        }

        const newSchedule: DoctorSchedule = {
          id: data.data?.insertedId ?? `sched-${Date.now()}`,
          ...payload,
          createdAt: new Date().toISOString(),
        };
        setSchedules((prev) => [newSchedule, ...prev]);
        toast({
          title: "Schedule added",
          description: `New availability saved for ${resolvedClinicName}.`,
          variant: "success",
        });
      }

      resetForm();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to save schedule";
      setFormError(message);
      toast({
        title: "Error",
        description: message,
        variant: "info",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = (id: string) => {
    // TODO: DATABASE INTEGRATION — PATCH /api/doctor/schedule/[id]
    setSchedules((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextActive = !s.isActive;
        toast({
          title: nextActive ? "Schedule activated" : "Schedule paused",
          description: `${s.clinicName} is now ${
            nextActive ? "active" : "inactive"
          }.`,
          variant: "info",
        });
        return { ...s, isActive: nextActive };
      })
    );
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/v1/schedule/${deleteTarget.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error("Failed to delete schedule");
      }
      setSchedules((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) {
        resetForm();
      }
      toast({
        title: "Schedule deleted",
        description: `Removed ${deleteTarget.clinicName}.`,
        variant: "success",
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to delete schedule. Please try again.",
        variant: "info",
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Doctor Schedule Management
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Configure your clinic availability, consultation hours, fees, and
            appointment capacity.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground">
            <Calendar className="h-3.5 w-3.5 text-primary" />
            {schedules.length} {schedules.length === 1 ? "Schedule" : "Schedules"}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {schedules.filter((s) => s.isActive).length} Active
          </span>
        </div>
      </div>

      {/* Add / Edit Schedule Form */}
      <section
        aria-labelledby="schedule-form-heading"
        className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
      >
        <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2
              id="schedule-form-heading"
              className="text-base font-semibold text-foreground"
            >
              {editingId ? "Edit Availability Schedule" : "Add New Schedule"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {editingId
                ? "Update the selected schedule details below."
                : "Fill in your clinic details, available days, and consultation preferences."}
            </p>
          </div>
          {editingId && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resetForm}
              className="gap-1.5"
            >
              <X className="h-3.5 w-3.5" />
              Cancel Edit
            </Button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Row 1: Schedule Title & Clinic Name */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="schedule-title"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Schedule Title{" "}
                <span className="font-normal text-muted-foreground">
                  (Optional)
                </span>
              </label>
              <Input
                id="schedule-title"
                type="text"
                placeholder="e.g., Morning Cardiology OPD"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="clinic-select"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Clinic Name <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <select
                id="clinic-select"
                value={selectedClinicOption}
                onChange={(e) => handleClinicSelectChange(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {PRESET_CLINICS.map((clinic) => (
                  <option key={clinic.name} value={clinic.name}>
                    {clinic.name}
                  </option>
                ))}
                <option value="__custom__">Other (Enter custom clinic)</option>
              </select>
            </div>

            {selectedClinicOption === "__custom__" ? (
              <div>
                <label
                  htmlFor="custom-clinic-name"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Custom Clinic Name <span className="text-rose-500 dark:text-rose-400">*</span>
                </label>
                <Input
                  id="custom-clinic-name"
                  type="text"
                  placeholder="Enter clinic or hospital name"
                  value={customClinicName}
                  onChange={(e) => setCustomClinicName(e.target.value)}
                />
              </div>
            ) : (
              <div>
                <label
                  htmlFor="clinic-address"
                  className="mb-1.5 block text-xs font-medium text-foreground"
                >
                  Clinic Address <span className="text-rose-500 dark:text-rose-400">*</span>
                </label>
                <Input
                  id="clinic-address"
                  type="text"
                  placeholder="Full clinic address"
                  value={clinicAddress}
                  onChange={(e) => setClinicAddress(e.target.value)}
                />
              </div>
            )}
          </div>

          {/* Custom Clinic Address row when custom clinic is selected */}
          {selectedClinicOption === "__custom__" && (
            <div>
              <label
                htmlFor="clinic-address-custom"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Clinic Address <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <Input
                id="clinic-address-custom"
                type="text"
                placeholder="Enter full clinic address"
                value={clinicAddress}
                onChange={(e) => setClinicAddress(e.target.value)}
              />
            </div>
          )}

          {/* Row 2: Weekdays */}
          <div>
            <span className="mb-1.5 block text-xs font-medium text-foreground">
              Week Days <span className="text-rose-500 dark:text-rose-400">*</span>
            </span>
            <div
              role="group"
              aria-label="Select available weekdays"
              className="flex flex-wrap gap-2"
            >
              {WEEKDAYS.map((day) => {
                const selected = weekdays.includes(day.value);
                return (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleWeekday(day.value)}
                    aria-pressed={selected}
                    className={cn(
                      "rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                      selected
                        ? "border-primary bg-primary text-primary-foreground shadow-xs"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {day.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 3: Start Time, End Time, Duration, Max Patients */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="start-time"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Start Time <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <Input
                id="start-time"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="end-time"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                End Time <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <Input
                id="end-time"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="appointment-duration"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Appointment Duration <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <select
                id="appointment-duration"
                value={duration}
                onChange={(e) =>
                  setDuration(Number(e.target.value) as AppointmentDuration)
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {DURATIONS.map((mins) => (
                  <option key={mins} value={mins}>
                    {mins} minutes
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="max-patients"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Maximum Patients <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <Input
                id="max-patients"
                type="number"
                min={1}
                placeholder="e.g., 20"
                value={maxPatients}
                onChange={(e) => setMaxPatients(e.target.value)}
              />
            </div>
          </div>

          {/* Row 4: Fee, Consultation Type, Break Start, Break End */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="consultation-fee"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Consultation Fee (BDT) <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <Input
                id="consultation-fee"
                type="number"
                min={0}
                step="50"
                placeholder="e.g., 1200"
                value={fee}
                onChange={(e) => setFee(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="consultation-type"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Consultation Type <span className="text-rose-500 dark:text-rose-400">*</span>
              </label>
              <select
                id="consultation-type"
                value={consultationType}
                onChange={(e) =>
                  setConsultationType(e.target.value as ConsultationType)
                }
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="in_person">In-person</option>
                <option value="online">Online</option>
                <option value="both">Both (In-person &amp; Online)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="break-start"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Break Start{" "}
                <span className="font-normal text-muted-foreground">
                  (Optional)
                </span>
              </label>
              <Input
                id="break-start"
                type="time"
                value={breakStart}
                onChange={(e) => setBreakStart(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="break-end"
                className="mb-1.5 block text-xs font-medium text-foreground"
              >
                Break End{" "}
                <span className="font-normal text-muted-foreground">
                  (Optional)
                </span>
              </label>
              <Input
                id="break-end"
                type="time"
                value={breakEnd}
                onChange={(e) => setBreakEnd(e.target.value)}
              />
            </div>
          </div>

          {/* Row 5: Additional Notes */}
          <div>
            <label
              htmlFor="additional-notes"
              className="mb-1.5 block text-xs font-medium text-foreground"
            >
              Additional Notes{" "}
              <span className="font-normal text-muted-foreground">
                (Optional)
              </span>
            </label>
            <textarea
              id="additional-notes"
              rows={2}
              placeholder="Any instructions for patients (e.g., bring previous reports, arrive 10 mins early)..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>

          {/* Validation Error Banner */}
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            {editingId && (
              <Button type="button" variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
            {!isSessionPending && !isVerified && (
              <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                Complete account verification to add or update schedules.
              </p>
            )}
            <Button
              type="submit"
              disabled={isSubmitting || !isVerified}
              className="gap-2"
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : editingId ? (
                <Edit3 className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editingId ? "Update Schedule" : "Add Schedule"}
            </Button>
          </div>
        </form>
      </section>

      {/* Schedule List Section */}
      <section aria-labelledby="schedule-list-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="schedule-list-heading"
              className="text-lg font-semibold text-foreground"
            >
              Configured Schedules
            </h2>
            <p className="text-xs text-muted-foreground">
              Manage your active and inactive clinic availability slots.
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-48 animate-pulse rounded-xl border border-border bg-card p-5"
              />
            ))}
          </div>
        ) : schedules.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center">
            <Calendar className="mb-3 h-10 w-10 text-muted-foreground/60" />
            <h3 className="text-sm font-semibold text-foreground">
              No schedules added yet
            </h3>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              Use the form above to add your first clinic availability schedule.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {schedules.map((schedule) => (
              <article
                key={schedule.id}
                className={cn(
                  "flex flex-col justify-between rounded-xl border bg-card p-5 shadow-xs transition-colors",
                  editingId === schedule.id
                    ? "border-primary ring-1 ring-primary/30"
                    : "border-border"
                )}
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      {(schedule.doctorName || session?.user?.name) && (
                        <p className="text-xs font-medium text-muted-foreground">
                          Dr. {schedule.doctorName || session?.user?.name}
                        </p>
                      )}
                      {schedule.title && (
                        <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                          {schedule.title}
                        </p>
                      )}
                      <h3 className="mt-0.5 flex items-center gap-2 text-base font-semibold text-foreground">
                        <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="truncate">{schedule.clinicName}</span>
                      </h3>
                      <p className="mt-1 flex items-start gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        <span>{schedule.clinicAddress}</span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(schedule.id)}
                      title="Click to toggle Active/Inactive status"
                      className={cn(
                        "shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                        schedule.isActive
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
                          : "border-slate-300 bg-slate-100 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
                      )}
                    >
                      {schedule.isActive ? "Active" : "Inactive"}
                    </button>
                  </div>

                  {/* Weekdays */}
                  <div className="flex flex-wrap gap-1.5">
                    {schedule.weekdays.map((day) => (
                      <span
                        key={day}
                        className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground"
                      >
                        {day}
                      </span>
                    ))}
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-border pt-3 text-xs sm:grid-cols-3">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="font-medium text-foreground">
                        {formatTime12h(schedule.startTime)} –{" "}
                        {formatTime12h(schedule.endTime)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Timer className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{schedule.duration} min / patient</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Users className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>Max {schedule.maxPatients} patients</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Banknote className="h-3.5 w-3.5 shrink-0 text-primary" />
                      <span className="font-medium text-foreground">
                        ৳ {schedule.fee.toLocaleString()} BDT
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      {schedule.consultationType === "online" ? (
                        <Video className="h-3.5 w-3.5 shrink-0 text-primary" />
                      ) : (
                        <Stethoscope className="h-3.5 w-3.5 shrink-0 text-primary" />
                      )}
                      <span>
                        {CONSULTATION_TYPE_LABELS[schedule.consultationType]}
                      </span>
                    </div>
                  </div>

                  {/* Break Time & Notes */}
                  {(schedule.breakStart || schedule.notes) && (
                    <div className="space-y-1.5 rounded-lg bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                      {schedule.breakStart && schedule.breakEnd && (
                        <p className="flex items-center gap-1.5">
                          <Coffee className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Break: {formatTime12h(schedule.breakStart)} –{" "}
                            {formatTime12h(schedule.breakEnd)}
                          </span>
                        </p>
                      )}
                      {schedule.notes && (
                        <p className="flex items-start gap-1.5">
                          <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{schedule.notes}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Card Footer Actions */}
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-border pt-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleStartEdit(schedule)}
                    className="gap-1.5"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setDeleteTarget(schedule)}
                    className="gap-1.5 border-rose-500/30 text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-lg">
            <h3
              id="delete-dialog-title"
              className="text-base font-semibold text-foreground"
            >
              Delete Schedule?
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete the schedule for{" "}
              <span className="font-medium text-foreground">
                {deleteTarget.clinicName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-5 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleConfirmDelete}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                Delete Schedule
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
