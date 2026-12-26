"use client";

import React, { useEffect, useMemo, useState } from "react";
import { FileText, Plus, CheckCircle2, Play, Loader2 } from "lucide-react";
import type {
  AppointmentStatus,
  DoctorPatientQueueItem,
  PrescriptionItem,
} from "@/lib/doctor-db";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<DoctorPatientQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | AppointmentStatus>(
    "all"
  );
  const [selected, setSelected] = useState<DoctorPatientQueueItem | null>(null);

  useEffect(() => {
    let active = true;
    async function loadPatients() {
      try {
        const res = await fetch("/api/doctor/patients", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          patients?: DoctorPatientQueueItem[];
        };
        if (active && Array.isArray(data.patients)) {
          setPatients(data.patients);
        }
      } catch (err) {
        console.error("Failed to load patients:", err);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPatients();
    return () => {
      active = false;
    };
  }, []);

  // Modal form state for Digital Prescription & Consultation Notes
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [medName, setMedName] = useState("");
  const [medDosage, setMedDosage] = useState("");
  const [medDuration, setMedDuration] = useState("");

  const filtered = useMemo(() => {
    if (statusFilter === "all") return patients;
    return patients.filter((p) => p.status === statusFilter);
  }, [patients, statusFilter]);

  const handleStatusChange = async (id: string, status: AppointmentStatus) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status } : p))
    );
    setSelected((prev) => (prev && prev.id === id ? { ...prev, status } : prev));
    try {
      await fetch(`/api/doctor/patients/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const openConsultationModal = (item: DoctorPatientQueueItem) => {
    setSelected(item);
    setDiagnosis(item.diagnosis);
    setNotes(item.consultationNotes);
    setMedName("");
    setMedDosage("");
    setMedDuration("");
  };

  const handleSaveConsultation = async () => {
    if (!selected) return;
    const id = selected.id;
    setPatients((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, diagnosis, consultationNotes: notes } : p
      )
    );
    setSelected((prev) =>
      prev ? { ...prev, diagnosis, consultationNotes: notes } : prev
    );
    try {
      await fetch(`/api/doctor/patients/${id}/consultation`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ diagnosis, consultationNotes: notes }),
      });
    } catch (err) {
      console.error("Failed to save consultation:", err);
    }
  };

  const handleAddPrescription = async () => {
    if (!selected || !medName.trim()) return;
    const id = selected.id;
    const newItem: PrescriptionItem = {
      medication: medName.trim(),
      dosage: medDosage.trim() || "As directed",
      duration: medDuration.trim() || "7 days",
    };
    const updatedPrescriptions = [...selected.prescriptions, newItem];
    setPatients((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, prescriptions: updatedPrescriptions } : p
      )
    );
    setSelected((prev) =>
      prev ? { ...prev, prescriptions: updatedPrescriptions } : prev
    );
    setMedName("");
    setMedDosage("");
    setMedDuration("");
    try {
      await fetch(`/api/doctor/patients/${id}/consultation`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prescriptions: updatedPrescriptions }),
      });
    } catch (err) {
      console.error("Failed to add prescription:", err);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          My Patients Queue
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage consultation progress, clinical notes, and digital
          prescriptions.
        </p>
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap gap-2">
        {(
          ["all", "waiting", "in_progress", "completed", "cancelled"] as const
        ).map((tab) => (
          <Button
            key={tab}
            size="sm"
            variant={statusFilter === tab ? "default" : "outline"}
            onClick={() => setStatusFilter(tab)}
            className="capitalize"
          >
            {tab.replace("_", " ")}
          </Button>
        ))}
      </div>

      {/* Queue List */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-semibold">{item.patientName}</p>
                <span className="text-xs text-muted-foreground">
                  ({item.age}y, {item.gender})
                </span>
                <StatusBadge
                  label={item.status.replace("_", " ")}
                  variant={
                    item.status === "completed"
                      ? "success"
                      : item.status === "in_progress"
                        ? "info"
                        : item.status === "waiting"
                          ? "warning"
                          : "danger"
                  }
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {item.appointmentTime} · {item.appointmentTime} ·{" "}
                {item.type === "online" ? "Online" : "In-Person"}
              </p>
              <p className="text-sm text-foreground/90">{item.reason}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {item.status === "waiting" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatusChange(item.id, "in_progress")}
                >
                  <Play className="mr-1 h-3.5 w-3.5" />
                  Start
                </Button>
              )}
              {item.status === "in_progress" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-emerald-600 dark:text-emerald-400"
                  onClick={() => handleStatusChange(item.id, "completed")}
                >
                  <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                  Complete
                </Button>
              )}
              <Button
                size="sm"
                onClick={() => openConsultationModal(item)}
              >
                <FileText className="mr-1.5 h-3.5 w-3.5" />
                Notes &amp; Rx ({item.prescriptions.length})
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Digital Prescription & Consultation Notes Modal */}
      <AdminModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={
          selected ? `Consultation: ${selected.patientName}` : "Consultation"
        }
        subtitle={
          selected
            ? `${selected.appointmentTime} · ${selected.appointmentTime}`
            : undefined
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Diagnosis
                </label>
                <Input
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="Enter primary diagnosis..."
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted-foreground">
                  Consultation Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Clinical observations, vitals, follow-up instructions..."
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>
              <Button size="sm" onClick={handleSaveConsultation}>
                Save Notes &amp; Diagnosis
              </Button>
            </div>

            <div className="border-t border-border pt-4">
              <h3 className="mb-2 text-sm font-semibold">
                Digital Prescription
              </h3>
              {selected.prescriptions.length > 0 && (
                <ul className="mb-3 space-y-2">
                  {selected.prescriptions.map((rx, idx) => (
                    <li
                      key={`${rx.medication}-${idx}`}
                      className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-xs"
                    >
                      <span className="font-medium">{rx.medication}</span>
                      <span className="text-muted-foreground">
                        {rx.dosage} · {rx.duration}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="grid gap-2 sm:grid-cols-4">
                <Input
                  placeholder="Medication"
                  value={medName}
                  onChange={(e) => setMedName(e.target.value)}
                />
                <Input
                  placeholder="Dosage"
                  value={medDosage}
                  onChange={(e) => setMedDosage(e.target.value)}
                />
                <Input
                  placeholder="Duration"
                  value={medDuration}
                  onChange={(e) => setMedDuration(e.target.value)}
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleAddPrescription}
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add Rx
                </Button>
              </div>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
