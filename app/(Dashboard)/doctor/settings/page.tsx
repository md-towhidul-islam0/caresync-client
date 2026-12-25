"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save, Stethoscope, User, CheckCircle2, AlertCircle } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { API_BASE } from "@/lib/patient-api";
import { uploadImageToImgbb } from "@/lib/upload";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function DoctorProfileSettingsPage() {
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    phone: "",
    image: "",
  });

  const [doctorForm, setDoctorForm] = useState({
    name: "",
    specialtyName: "",
    qualifications: "",
    experienceYears: "",
    consultationFee: "",
    workplace: "",
    workingArea: "",
    bio: "",
  });

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    async function loadProfile() {
      try {
        setIsLoading(true);
        const res = await fetch(`${API_BASE}/api/v1/doctor/profile?userId=${encodeURIComponent(userId!)}`, {
          signal: controller.signal,
        });
        const json = await res.json();
        if (json.success && json.data) {
          if (json.data.user) {
            setUserForm({
              name: json.data.user.name ?? "",
              email: json.data.user.email ?? "",
              phone: json.data.user.phone ?? "",
              image: json.data.user.image ?? "",
            });
          }
          if (json.data.doctor) {
            setDoctorForm({
              name: json.data.doctor.name ?? "",
              specialtyName: json.data.doctor.specialtyName ?? "",
              qualifications: json.data.doctor.qualifications ?? "",
              experienceYears: String(json.data.doctor.experienceYears ?? ""),
              consultationFee: String(json.data.doctor.consultationFee ?? ""),
              workplace: json.data.doctor.workplace ?? "",
              workingArea: json.data.doctor.workingArea ?? "",
              bio: json.data.doctor.bio ?? "",
            });
          }
        }
      } catch (err) {
        if ((err as { name?: string }).name === "AbortError") return;
      } finally {
        setIsLoading(false);
      }
    }
    loadProfile();
    return () => controller.abort();
  }, [userId]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploading(true);
      setStatusMsg(null);
      const url = await uploadImageToImgbb(file);
      setUserForm((prev) => ({ ...prev, image: url }));
    } catch {
      setStatusMsg({ type: "error", text: "Failed to upload image to ImageBB." });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || isSaving) return;
    try {
      setIsSaving(true);
      setStatusMsg(null);
      const res = await fetch(`${API_BASE}/api/v1/doctor/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          user: {
            name: userForm.name,
            phone: userForm.phone,
            image: userForm.image,
          },
          doctor: {
            name: doctorForm.name,
            specialtyName: doctorForm.specialtyName,
            qualifications: doctorForm.qualifications,
            experienceYears: Number(doctorForm.experienceYears) || 0,
            consultationFee: Number(doctorForm.consultationFee) || 0,
            workplace: doctorForm.workplace,
            workingArea: doctorForm.workingArea,
            bio: doctorForm.bio,
          },
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setStatusMsg({ type: "success", text: "User & doctor profile updated successfully." });
      } else {
        setStatusMsg({ type: "error", text: json.message || "Failed to update profile." });
      }
    } catch {
      setStatusMsg({ type: "error", text: "Network error while saving profile." });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Profile Settings</h2>
        <p className="text-sm text-muted-foreground">
          Update your user account details and public doctor profile.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            statusMsg.type === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* User Account Profile */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">User Account Profile</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex items-center gap-4">
              {userForm.image ? (
                <img
                  src={userForm.image}
                  alt="Profile"
                  className="h-16 w-16 rounded-full border border-border object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <User className="h-7 w-7" />
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-medium text-muted-foreground">
                  Profile Photo (ImageBB)
                </label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isUploading}
                />
                {isUploading && (
                  <p className="text-xs text-primary">Uploading to ImageBB...</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Account Name</label>
              <Input
                value={userForm.name}
                onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Your account name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Email (Read-only)</label>
              <Input value={userForm.email} disabled />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Phone</label>
              <Input
                value={userForm.phone}
                onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+880..."
              />
            </div>
          </div>
        </div>

        {/* Doctor Professional Profile */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">Doctor Professional Profile</h3>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Display Name</label>
              <Input
                value={doctorForm.name}
                onChange={(e) => setDoctorForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Dr. Full Name"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Specialty</label>
              <Input
                value={doctorForm.specialtyName}
                onChange={(e) => setDoctorForm((p) => ({ ...p, specialtyName: e.target.value }))}
                placeholder="e.g. Cardiology"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Qualifications</label>
              <Input
                value={doctorForm.qualifications}
                onChange={(e) => setDoctorForm((p) => ({ ...p, qualifications: e.target.value }))}
                placeholder="e.g. MBBS, FCPS"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Experience (Years)</label>
              <Input
                type="number"
                min={0}
                value={doctorForm.experienceYears}
                onChange={(e) => setDoctorForm((p) => ({ ...p, experienceYears: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Consultation Fee (BDT)</label>
              <Input
                type="number"
                min={0}
                value={doctorForm.consultationFee}
                onChange={(e) => setDoctorForm((p) => ({ ...p, consultationFee: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium">Workplace / Hospital</label>
              <Input
                value={doctorForm.workplace}
                onChange={(e) => setDoctorForm((p) => ({ ...p, workplace: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium">Working Area</label>
              <Input
                value={doctorForm.workingArea}
                onChange={(e) => setDoctorForm((p) => ({ ...p, workingArea: e.target.value }))}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium">Bio</label>
              <textarea
                rows={3}
                value={doctorForm.bio}
                onChange={(e) => setDoctorForm((p) => ({ ...p, bio: e.target.value }))}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Brief professional bio..."
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={isSaving || isUploading}>
            {isSaving ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
