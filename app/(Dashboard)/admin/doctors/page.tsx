"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Ban,
  RotateCcw,
  FileText,
  Eye,
  Award,
} from "lucide-react";
import {
  type AdminDoctorRecord,
  type VerificationStatus,
} from "@/data/admin";
import { fetchAdminDoctors } from "@/lib/doctors";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/admin/status-badge";
import { AdminModal } from "@/components/admin/admin-modal";

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<AdminDoctorRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDoctors() {
      try {
        setIsLoading(true);
        setLoadError(null);
        const data = await fetchAdminDoctors(controller.signal);
        setDoctors(data);
      } catch (err) {
        if ((err as { name?: string }).name === "AbortError") return;
        setLoadError(
          err instanceof Error ? err.message : "Failed to load doctors."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadDoctors();
    return () => controller.abort();
  }, []);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | VerificationStatus
  >("all");
  const [accountFilter, setAccountFilter] = useState<
    "all" | "active" | "suspended"
  >("all");
  const [selectedDoctor, setSelectedDoctor] =
    useState<AdminDoctorRecord | null>(null);
  const [previewDocUrl, setPreviewDocUrl] = useState<string | null>(null);

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesQuery =
        !q ||
        doc.name.toLowerCase().includes(q) ||
        doc.email.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.licenseNumber.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "all" || doc.verificationStatus === statusFilter;
      const matchesAccount =
        accountFilter === "all" || doc.accountStatus === accountFilter;
      return matchesQuery && matchesStatus && matchesAccount;
    });
  }, [doctors, search, statusFilter, accountFilter]);

  const updateDoctor = (
    id: string,
    updater: (doc: AdminDoctorRecord) => AdminDoctorRecord
  ) => {
    setDoctors((prev) => prev.map((d) => (d.id === id ? updater(d) : d)));
    setSelectedDoctor((prev) => (prev && prev.id === id ? updater(prev) : prev));
  };

  // TODO: DATABASE INTEGRATION
  // Collection: doctors
  // Endpoint: PATCH /api/admin/doctors/[id]/verification
  // Fields: verificationStatus ("approved" | "rejected")
  const handleVerification = (id: string, status: VerificationStatus) => {
    updateDoctor(id, (doc) => ({ ...doc, verificationStatus: status }));
  };

  // TODO: DATABASE INTEGRATION
  // Collection: doctors
  // Endpoint: PATCH /api/admin/doctors/[id]/badge
  // Fields: isSpecialistVerified (boolean)
  const handleToggleBadge = (id: string) => {
    updateDoctor(id, (doc) => ({
      ...doc,
      isSpecialistVerified: !doc.isSpecialistVerified,
    }));
  };

  // TODO: DATABASE INTEGRATION
  // Collection: doctors (and users)
  // Endpoint: PATCH /api/admin/doctors/[id]/status
  // Fields: accountStatus ("active" | "suspended")
  const handleToggleAccountStatus = (id: string) => {
    updateDoctor(id, (doc) => ({
      ...doc,
      accountStatus: doc.accountStatus === "active" ? "suspended" : "active",
    }));
  };

  const counts = useMemo(
    () => ({
      all: doctors.length,
      pending: doctors.filter((d) => d.verificationStatus === "pending").length,
      approved: doctors.filter((d) => d.verificationStatus === "approved")
        .length,
      rejected: doctors.filter((d) => d.verificationStatus === "rejected")
        .length,
    }),
    [doctors]
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          Doctor Verification &amp; Management
        </h2>
        <p className="text-sm text-muted-foreground">
          Review medical licenses, approve or reject applications, and manage
          specialist badges.
        </p>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((tab) => (
            <Button
              key={tab}
              size="sm"
              variant={statusFilter === tab ? "default" : "outline"}
              onClick={() => setStatusFilter(tab)}
              className="capitalize"
            >
              {tab} ({counts[tab]})
            </Button>
          ))}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search name, license, specialty..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8"
            />
          </div>
          <select
            value={accountFilter}
            onChange={(e) =>
              setAccountFilter(
                e.target.value as "all" | "active" | "suspended"
              )
            }
            className="h-9 rounded-md border border-input bg-background px-3 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            aria-label="Filter by account status"
          >
            <option value="all" className="dark:bg-slate-900 dark:text-slate-100">
              All Accounts
            </option>
            <option value="active" className="dark:bg-slate-900 dark:text-slate-100">
              Active Only
            </option>
            <option value="suspended" className="dark:bg-slate-900 dark:text-slate-100">
              Suspended Only
            </option>
          </select>
        </div>
      </div>

      {/* Doctors Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Doctor</th>
                <th className="px-4 py-3 font-medium">Specialty &amp; License</th>
                <th className="px-4 py-3 font-medium">Applied</th>
                <th className="px-4 py-3 font-medium">Verification</th>
                <th className="px-4 py-3 font-medium">Account</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredDoctors.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    No doctor records match your filters.
                  </td>
                </tr>
              ) : (
                filteredDoctors.map((doc) => (
                  <tr
                    key={doc.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                          {doc.name.replace("Dr. ", "").charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 font-medium">
                            <span>{doc.name}</span>
                            {doc.isSpecialistVerified && (
                              <Award
                                className="h-4 w-4 text-sky-500 dark:text-sky-400"
                                aria-label="Specialist Verified"
                              />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {doc.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium">{doc.specialization}</p>
                      <p className="text-xs text-muted-foreground">
                        {doc.licenseNumber}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {doc.applicationDate}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={doc.verificationStatus}
                        variant={
                          doc.verificationStatus === "approved"
                            ? "success"
                            : doc.verificationStatus === "pending"
                              ? "warning"
                              : "danger"
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={doc.accountStatus}
                        variant={
                          doc.accountStatus === "active" ? "info" : "danger"
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedDoctor(doc);
                            setPreviewDocUrl(null);
                          }}
                        >
                          <Eye className="mr-1 h-3.5 w-3.5" />
                          Inspect
                        </Button>
                        {doc.verificationStatus === "pending" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                              onClick={() =>
                                handleVerification(doc.id, "approved")
                              }
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
                              onClick={() =>
                                handleVerification(doc.id, "rejected")
                              }
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Doctor Details & License Inspection Modal */}
      <AdminModal
        open={Boolean(selectedDoctor)}
        onClose={() => {
          setSelectedDoctor(null);
          setPreviewDocUrl(null);
        }}
        title={selectedDoctor?.name ?? "Doctor Details"}
        subtitle={
          selectedDoctor
            ? `${selectedDoctor.specialization} · ${selectedDoctor.qualifications}`
            : undefined
        }
      >
        {selectedDoctor && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="font-medium">{selectedDoctor.email}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-medium">{selectedDoctor.phone}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Medical License Number
                </p>
                <p className="font-medium">{selectedDoctor.licenseNumber}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Location &amp; Fee
                </p>
                <p className="font-medium">
                  {selectedDoctor.location} · ৳{selectedDoctor.consultationFee}
                </p>
              </div>
            </div>

            {/* License & Certificate Documents */}
            <div>
              <h3 className="mb-2 text-sm font-semibold">
                Submitted Medical Documents
              </h3>
              <p className="mb-3 text-xs text-muted-foreground">
                {/* TODO: DATABASE INTEGRATION — Load signed URLs from secure document storage */}
                Document URLs are mock placeholders; replace with signed
                storage URLs in production.
              </p>
              <div className="space-y-2">
                {selectedDoctor.documents.map((doc) => (
                  <div
                    key={doc.title}
                    className="flex items-center justify-between rounded-lg border border-border p-3"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="h-4 w-4 text-primary" />
                      <div>
                        <p className="text-sm font-medium">{doc.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.url}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewDocUrl(doc.url)}
                    >
                      Preview
                    </Button>
                  </div>
                ))}
              </div>

              {previewDocUrl && (
                <div className="mt-3 rounded-lg border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
                  Previewing mock document:{" "}
                  <span className="font-medium text-foreground">
                    {previewDocUrl}
                  </span>
                  <p className="mt-1">
                    In production, render an authenticated PDF/image viewer
                    here.
                  </p>
                </div>
              )}
            </div>

            {/* Management Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={
                    selectedDoctor.verificationStatus === "approved"
                      ? "default"
                      : "outline"
                  }
                  onClick={() =>
                    handleVerification(selectedDoctor.id, "approved")
                  }
                >
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant={
                    selectedDoctor.verificationStatus === "rejected"
                      ? "destructive"
                      : "outline"
                  }
                  onClick={() =>
                    handleVerification(selectedDoctor.id, "rejected")
                  }
                >
                  <XCircle className="mr-1.5 h-4 w-4" />
                  Reject
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleToggleBadge(selectedDoctor.id)}
                >
                  <ShieldCheck className="mr-1.5 h-4 w-4" />
                  {selectedDoctor.isSpecialistVerified
                    ? "Remove Specialist Badge"
                    : "Grant Specialist Badge"}
                </Button>
              </div>

              <Button
                size="sm"
                variant={
                  selectedDoctor.accountStatus === "active"
                    ? "destructive"
                    : "outline"
                }
                onClick={() => handleToggleAccountStatus(selectedDoctor.id)}
              >
                {selectedDoctor.accountStatus === "active" ? (
                  <>
                    <Ban className="mr-1.5 h-4 w-4" />
                    Suspend Account
                  </>
                ) : (
                  <>
                    <RotateCcw className="mr-1.5 h-4 w-4" />
                    Reactivate Account
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </AdminModal>
    </div>
  );
}
