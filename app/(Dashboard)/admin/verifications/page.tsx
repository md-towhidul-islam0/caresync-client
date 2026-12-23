"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Loader2,
  Search,
  Stethoscope,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";

type ApplicationStatus = "pending" | "approved" | "rejected";

interface VerificationDoc {
  title: string;
  type: string;
  url: string;
}

interface DoctorApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  specialtyName: string;
  qualifications: string;
  licenseNumber: string;
  experienceYears: number;
  consultationFee: number;
  workplace: string;
  workingArea: string;
  bio?: string;
  documents: VerificationDoc[];
  status: ApplicationStatus;
  submittedAt: string;
}

interface ClinicApplication {
  id: string;
  userId: string;
  clinicName: string;
  ownerName: string;
  email: string;
  phone: string;
  registrationNumber: string;
  tradeLicenseNumber: string;
  address: string;
  city: string;
  district: string;
  area: string;
  division: string;
  services: string[];
  description?: string;
  documents: VerificationDoc[];
  status: ApplicationStatus;
  submittedAt: string;
}

const PAGE_SIZE = 8;

const STATUS_VARIANT: Record<ApplicationStatus, "warning" | "success" | "danger"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export default function AdminVerificationsPage() {
  const [activeTab, setActiveTab] = useState<"doctor" | "clinic">("doctor");
  const [doctorApps, setDoctorApps] = useState<DoctorApplication[]>([]);
  const [clinicApps, setClinicApps] = useState<ClinicApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ApplicationStatus>("all");
  const [page, setPage] = useState(1);

  const [selectedDoctor, setSelectedDoctor] = useState<DoctorApplication | null>(null);
  const [selectedClinic, setSelectedClinic] = useState<ClinicApplication | null>(null);
  const [previewDoc, setPreviewDoc] = useState<VerificationDoc | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    type: "approve" | "reject";
    targetType: "doctor" | "clinic";
    id: string;
    name: string;
  } | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [processingDecision, setProcessingDecision] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadApplications = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      setError(null);
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/v1/admin/verifications`, {
        signal,
        credentials: "include",
        cache: "no-store",
      });
      const payload = (await res.json()) as {
        success?: boolean;
        message?: string;
        data?: {
          doctorApplications?: DoctorApplication[];
          clinicApplications?: ClinicApplication[];
        };
      };
      if (!res.ok || !payload.success || !payload.data) {
        setError(payload.message ?? "Failed to load verification applications.");
        return;
      }
      setDoctorApps(payload.data.doctorApplications ?? []);
      setClinicApps(payload.data.clinicApplications ?? []);
    } catch (err) {
      if ((err as { name?: string }).name === "AbortError") return;
      setError("Network error while loading verification applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadApplications(controller.signal);
    return () => controller.abort();
  }, []);

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctorApps.filter((app) => {
      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.fullName.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.specialtyName.toLowerCase().includes(q) ||
        app.licenseNumber.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [doctorApps, search, statusFilter]);

  const filteredClinics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clinicApps.filter((app) => {
      const matchesStatus = statusFilter === "all" || app.status === statusFilter;
      const matchesQuery =
        !q ||
        app.clinicName.toLowerCase().includes(q) ||
        app.ownerName.toLowerCase().includes(q) ||
        app.email.toLowerCase().includes(q) ||
        app.registrationNumber.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [clinicApps, search, statusFilter]);

  const activeList = activeTab === "doctor" ? filteredDoctors : filteredClinics;
  const totalPages = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedDoctors = filteredDoctors.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const paginatedClinics = filteredClinics.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handlePreparedDecision = async () => {
    if (!confirmAction || processingDecision) return;
    try {
      setProcessingDecision(true);
      setActionError(null);
      setActionMessage(null);

      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:5000";
      const res = await fetch(`${apiBase}/api/v1/admin/verifications`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetType: confirmAction.targetType,
          id: confirmAction.id,
          decision: confirmAction.type === "approve" ? "approved" : "rejected",
          reviewNote: reviewNote.trim() || undefined,
        }),
      });

      const payload = (await res.json()) as { success?: boolean; message?: string };
      if (!res.ok || !payload.success) {
        setActionError(payload.message ?? "Failed to process verification decision.");
        setConfirmAction(null);
        return;
      }

      setActionMessage(
        `${confirmAction.name} has been ${confirmAction.type === "approve" ? "approved" : "rejected"}.`
      );
      setConfirmAction(null);
      setReviewNote("");
      setSelectedDoctor(null);
      setSelectedClinic(null);
      await loadApplications();
    } catch {
      setActionError("Network error while processing verification decision.");
      setConfirmAction(null);
    } finally {
      setProcessingDecision(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Verification Applications
          </h2>
          <p className="text-sm text-muted-foreground">
            Review submitted doctor and clinic verification applications.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="rounded-md border border-border bg-card px-2.5 py-1">
            Doctors: <strong>{doctorApps.length}</strong>
          </span>
          <span className="rounded-md border border-border bg-card px-2.5 py-1">
            Clinics: <strong>{clinicApps.length}</strong>
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        <Button
          type="button"
          variant={activeTab === "doctor" ? "default" : "outline"}
          onClick={() => {
            setActiveTab("doctor");
            setPage(1);
          }}
        >
          <Stethoscope className="size-4" />
          Doctor Applications ({doctorApps.length})
        </Button>
        <Button
          type="button"
          variant={activeTab === "clinic" ? "default" : "outline"}
          onClick={() => {
            setActiveTab("clinic");
            setPage(1);
          }}
        >
          <Building2 className="size-4" />
          Clinic Applications ({clinicApps.length})
        </Button>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={
              activeTab === "doctor"
                ? "Search name, email, specialty, license..."
                : "Search clinic, owner, email, reg..."
            }
            className="pl-8"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(["all", "pending", "approved", "rejected"] as const).map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={statusFilter === status ? "default" : "outline"}
              onClick={() => {
                setStatusFilter(status);
                setPage(1);
              }}
              className="capitalize"
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {actionMessage && (
        <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-900/60 dark:bg-teal-950/40 dark:text-teal-100">
          {actionMessage}
        </div>
      )}

      {actionError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-border bg-card py-16">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-sm text-destructive">
          {error}
        </div>
      ) : activeList.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          No {activeTab} applications match your current filters.
        </div>
      ) : activeTab === "doctor" ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Specialty &amp; Quals</th>
                <th className="px-4 py-3">License &amp; Exp</th>
                <th className="px-4 py-3">Workplace</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedDoctors.map((doc) => (
                <tr key={doc.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{doc.fullName}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    <div>{doc.email}</div>
                    <div>{doc.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div className="font-medium">{doc.specialtyName}</div>
                    <div className="text-muted-foreground">{doc.qualifications}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{doc.licenseNumber}</div>
                    <div className="text-muted-foreground">{doc.experienceYears} yrs</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{doc.workplace}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {doc.submittedAt ? new Date(doc.submittedAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={doc.status} variant={STATUS_VARIANT[doc.status]} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedDoctor(doc)}>
                      <Eye className="size-3.5" />
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Clinic &amp; Owner</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Reg &amp; Trade License</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Services</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {paginatedClinics.map((clinic) => (
                <tr key={clinic.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="font-medium">{clinic.clinicName}</div>
                    <div className="text-xs text-muted-foreground">{clinic.ownerName}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    <div>{clinic.email}</div>
                    <div>{clinic.phone}</div>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <div>{clinic.registrationNumber}</div>
                    <div className="text-muted-foreground">{clinic.tradeLicenseNumber}</div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    <div>{clinic.address}</div>
                    <div>
                      {clinic.city}, {clinic.division}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {clinic.services?.slice(0, 3).join(", ")}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {clinic.submittedAt ? new Date(clinic.submittedAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge label={clinic.status} variant={STATUS_VARIANT[clinic.status]} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedClinic(clinic)}>
                      <Eye className="size-3.5" />
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="size-4" />
              Prev
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Doctor Details Modal */}
      <AdminModal
        open={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        title={selectedDoctor?.fullName ?? "Doctor Application"}
        description={selectedDoctor?.specialtyName}
      >
        {selectedDoctor && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><strong>Email:</strong> {selectedDoctor.email}</p>
              <p><strong>Phone:</strong> {selectedDoctor.phone}</p>
              <p><strong>Qualifications:</strong> {selectedDoctor.qualifications}</p>
              <p><strong>License:</strong> {selectedDoctor.licenseNumber}</p>
              <p><strong>Experience:</strong> {selectedDoctor.experienceYears} years</p>
              <p><strong>Fee:</strong> ৳{selectedDoctor.consultationFee}</p>
              <p><strong>Workplace:</strong> {selectedDoctor.workplace}</p>
              <p><strong>Area:</strong> {selectedDoctor.workingArea}</p>
            </div>
            {selectedDoctor.bio && (
              <p className="text-muted-foreground">{selectedDoctor.bio}</p>
            )}
            <div>
              <h4 className="mb-2 font-semibold">Submitted Documents</h4>
              <div className="space-y-1.5">
                {selectedDoctor.documents?.map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                  >
                    <span className="flex items-center gap-2 text-xs">
                      <FileText className="size-4 text-muted-foreground" />
                      {doc.title}
                    </span>
                    <Button size="xs" variant="outline" onClick={() => setPreviewDoc(doc)}>
                      Preview
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                variant="destructive"
                onClick={() =>
                  setConfirmAction({
                    type: "reject",
                    targetType: "doctor",
                    id: selectedDoctor.id,
                    name: selectedDoctor.fullName,
                  })
                }
              >
                <XCircle className="size-4" />
                Reject
              </Button>
              <Button
                onClick={() =>
                  setConfirmAction({
                    type: "approve",
                    targetType: "doctor",
                    id: selectedDoctor.id,
                    name: selectedDoctor.fullName,
                  })
                }
              >
                <CheckCircle2 className="size-4" />
                Approve
              </Button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Clinic Details Modal */}
      <AdminModal
        open={Boolean(selectedClinic)}
        onClose={() => setSelectedClinic(null)}
        title={selectedClinic?.clinicName ?? "Clinic Application"}
        description={selectedClinic?.ownerName}
      >
        {selectedClinic && (
          <div className="space-y-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              <p><strong>Owner:</strong> {selectedClinic.ownerName}</p>
              <p><strong>Email:</strong> {selectedClinic.email}</p>
              <p><strong>Phone:</strong> {selectedClinic.phone}</p>
              <p><strong>Reg No:</strong> {selectedClinic.registrationNumber}</p>
              <p><strong>Trade License:</strong> {selectedClinic.tradeLicenseNumber}</p>
              <p><strong>Location:</strong> {selectedClinic.area}, {selectedClinic.district}, {selectedClinic.division}</p>
              <p className="sm:col-span-2"><strong>Address:</strong> {selectedClinic.address}</p>
              <p className="sm:col-span-2"><strong>Services:</strong> {selectedClinic.services?.join(", ")}</p>
            </div>
            {selectedClinic.description && (
              <p className="text-muted-foreground">{selectedClinic.description}</p>
            )}
            <div>
              <h4 className="mb-2 font-semibold">Submitted Documents</h4>
              <div className="space-y-1.5">
                {selectedClinic.documents?.map((doc, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                  >
                    <span className="flex items-center gap-2 text-xs">
                      <FileText className="size-4 text-muted-foreground" />
                      {doc.title}
                    </span>
                    <Button size="xs" variant="outline" onClick={() => setPreviewDoc(doc)}>
                      Preview
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-4">
              <Button
                variant="destructive"
                onClick={() =>
                  setConfirmAction({
                    type: "reject",
                    targetType: "clinic",
                    id: selectedClinic.id,
                    name: selectedClinic.clinicName,
                  })
                }
              >
                <XCircle className="size-4" />
                Reject
              </Button>
              <Button
                onClick={() =>
                  setConfirmAction({
                    type: "approve",
                    targetType: "clinic",
                    id: selectedClinic.id,
                    name: selectedClinic.clinicName,
                  })
                }
              >
                <CheckCircle2 className="size-4" />
                Approve
              </Button>
            </div>
          </div>
        )}
      </AdminModal>

      {/* Document Preview Modal */}
      <AdminModal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title ?? "Document Preview"}
      >
        {previewDoc && (
          <div className="space-y-3 text-sm">
            <p className="text-xs text-muted-foreground">
              Document reference: <code>{previewDoc.url}</code>
            </p>
            <p className="rounded-md border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
              Private document preview is restricted to authenticated Admin
              sessions. Signed/authenticated file streaming will be wired once
              cloud object storage is connected.
            </p>
          </div>
        )}
      </AdminModal>

      {/* Approve / Reject Confirmation Modal */}
      <AdminModal
        open={Boolean(confirmAction)}
        onClose={() => {
          if (!processingDecision) {
            setConfirmAction(null);
            setReviewNote("");
          }
        }}
        title={
          confirmAction?.type === "approve"
            ? "Confirm Approval"
            : "Confirm Rejection"
        }
      >
        {confirmAction && (
          <div className="space-y-4 text-sm">
            <p>
              Are you sure you want to{" "}
              <strong>{confirmAction.type}</strong> the {confirmAction.targetType}{" "}
              application for <strong>{confirmAction.name}</strong>?
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">
                Review Note (optional)
              </label>
              <textarea
                rows={2}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Add a note for the applicant..."
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                disabled={processingDecision}
                onClick={() => {
                  setConfirmAction(null);
                  setReviewNote("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant={confirmAction.type === "reject" ? "destructive" : "default"}
                disabled={processingDecision}
                onClick={handlePreparedDecision}
              >
                {processingDecision ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>Confirm {confirmAction.type === "approve" ? "Approve" : "Reject"}</>
                )}
              </Button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
