"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, FileText, Image as ImageIcon, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadImageToImgbb } from "@/lib/upload";
import { Input } from "@/components/ui/input";
import { authClient, useSession } from "@/lib/auth-client";

interface DoctorVerificationFormProps {
  onBack: () => void;
}

interface DoctorFormValues {
  name: string;
  email: string;
  phone: string;
  qualifications: string;
  specialization: string;
  licenseNumber: string;
  experienceYears: string;
  workplace: string;
  workingArea: string;
  consultationFee: string;
  additionalInfo: string;
}

type DoctorFormErrors = Partial<Record<keyof DoctorFormValues | "profileImage" | "licenseDocs", string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{8,20}$/;

export function DoctorVerificationForm({ onBack }: DoctorVerificationFormProps) {
  const [values, setValues] = useState<DoctorFormValues>({
    name: "",
    email: "",
    phone: "",
    qualifications: "",
    specialization: "",
    licenseNumber: "",
    experienceYears: "",
    workplace: "",
    workingArea: "",
    consultationFee: "",
    additionalInfo: "",
  });

  const router = useRouter();
  const { data: session } = useSession();
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [profileImageName, setProfileImageName] = useState<string>("");
  const [licenseFiles, setLicenseFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<DoctorFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (field: keyof DoctorFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const [profileImageUrl, setProfileImageUrl] = useState<string | undefined>(undefined);

  const handleProfileImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileImageName(file.name);
    setProfileImagePreview(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, profileImage: undefined }));
    try {
      const url = await uploadImageToImgbb(file);
      setProfileImageUrl(url);
    } catch {
      setErrors((prev) => ({
        ...prev,
        profileImage: "Failed to upload image. Please try again.",
      }));
    }
  };

  const handleLicenseDocsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setLicenseFiles(files);
    setErrors((prev) => ({ ...prev, licenseDocs: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: DoctorFormErrors = {};

    if (!values.name.trim()) nextErrors.name = "Full name is required.";
    if (!values.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!values.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!PHONE_REGEX.test(values.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    if (!values.qualifications.trim()) nextErrors.qualifications = "Medical degree / qualification is required.";
    if (!values.specialization.trim()) nextErrors.specialization = "Specialization is required.";
    if (!values.licenseNumber.trim()) nextErrors.licenseNumber = "BMDC registration number is required.";
    if (!values.experienceYears.trim() || Number(values.experienceYears) < 0) {
      nextErrors.experienceYears = "Enter valid years of experience.";
    }
    if (!values.workplace.trim()) nextErrors.workplace = "Current workplace / hospital is required.";
    if (!values.workingArea.trim()) nextErrors.workingArea = "Working area is required.";
    if (!values.consultationFee.trim() || Number(values.consultationFee) <= 0) {
      nextErrors.consultationFee = "Enter a valid consultation fee.";
    }
    if (licenseFiles.length === 0) {
      nextErrors.licenseDocs = "Please upload your medical license or certificate.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;
    setSubmitError(null);
    if (!validate()) return;

    try {
      setIsSubmitting(true);
      const apiBase =
        process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:5000";
      const response = await fetch(`${apiBase}/api/v1/verification/doctor`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          userId: session?.user?.id ?? "",
          image: profileImageName ? `/uploads/doctors/${profileImageName}` : null,
          documents: licenseFiles.map((file) => ({
            title: file.name,
            url: `/uploads/verification/${encodeURIComponent(file.name)}`,
          })),
        }),
      });

      const payload = (await response.json()) as { success?: boolean; message?: string };
      if (!response.ok || !payload.success) {
        setSubmitError(payload.message ?? "Failed to submit application.");
        return;
      }

      await authClient.updateUser({ verificationStatus: "pending" });
      setIsSubmitted(true);
      router.refresh();
    } catch {
      setSubmitError("Network error while submitting. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
          <Clock className="size-7" />
        </div>
        <h2 className="text-xl font-bold text-foreground">Verification Pending</h2>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          Your doctor verification application has been submitted and is now
          pending admin review.
        </p>
        <Button type="button" variant="outline" onClick={onBack} className="mt-6">
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-bold text-foreground">Doctor Verification Form</h2>
          <p className="text-sm text-muted-foreground">
            Provide your medical credentials and BMDC registration details.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Full Name *</label>
          <Input
            value={values.name}
            onChange={(e) => handleChange("name", e.target.value)}
            placeholder="Dr. Farhana Rahman"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Email Address *</label>
          <Input
            type="email"
            value={values.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="doctor@example.com"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Phone Number *</label>
          <Input
            value={values.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            placeholder="+880 1711-000000"
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Medical Degree / Qualification *</label>
          <Input
            value={values.qualifications}
            onChange={(e) => handleChange("qualifications", e.target.value)}
            placeholder="MBBS, FCPS (Cardiology)"
            aria-invalid={Boolean(errors.qualifications)}
          />
          {errors.qualifications && <p className="text-xs text-destructive">{errors.qualifications}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Specialization *</label>
          <Input
            value={values.specialization}
            onChange={(e) => handleChange("specialization", e.target.value)}
            placeholder="Cardiology"
            aria-invalid={Boolean(errors.specialization)}
          />
          {errors.specialization && <p className="text-xs text-destructive">{errors.specialization}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">BMDC Registration Number *</label>
          <Input
            value={values.licenseNumber}
            onChange={(e) => handleChange("licenseNumber", e.target.value)}
            placeholder="BMDC-A-48291"
            aria-invalid={Boolean(errors.licenseNumber)}
          />
          {errors.licenseNumber && <p className="text-xs text-destructive">{errors.licenseNumber}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Years of Experience *</label>
          <Input
            type="number"
            min={0}
            value={values.experienceYears}
            onChange={(e) => handleChange("experienceYears", e.target.value)}
            placeholder="5"
            aria-invalid={Boolean(errors.experienceYears)}
          />
          {errors.experienceYears && <p className="text-xs text-destructive">{errors.experienceYears}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Consultation Fee (BDT) *</label>
          <Input
            type="number"
            min={0}
            value={values.consultationFee}
            onChange={(e) => handleChange("consultationFee", e.target.value)}
            placeholder="1200"
            aria-invalid={Boolean(errors.consultationFee)}
          />
          {errors.consultationFee && <p className="text-xs text-destructive">{errors.consultationFee}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Current Workplace / Hospital *</label>
          <Input
            value={values.workplace}
            onChange={(e) => handleChange("workplace", e.target.value)}
            placeholder="Dhaka Medical College Hospital"
            aria-invalid={Boolean(errors.workplace)}
          />
          {errors.workplace && <p className="text-xs text-destructive">{errors.workplace}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Working Area / City *</label>
          <Input
            value={values.workingArea}
            onChange={(e) => handleChange("workingArea", e.target.value)}
            placeholder="Dhanmondi, Dhaka"
            aria-invalid={Boolean(errors.workingArea)}
          />
          {errors.workingArea && <p className="text-xs text-destructive">{errors.workingArea}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-dashed border-border p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <ImageIcon className="size-4 text-teal-600 dark:text-teal-400" />
            Profile Image (Optional)
          </label>
          <Input type="file" accept="image/*" onChange={handleProfileImageChange} />
          {profileImagePreview && (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={profileImagePreview}
                alt="Profile preview"
                className="size-12 rounded-full object-cover ring-1 ring-border"
              />
              <span className="truncate text-xs text-muted-foreground">{profileImageName}</span>
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-lg border border-dashed border-border p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Upload className="size-4 text-teal-600 dark:text-teal-400" />
            Medical License / Certificate Upload *
          </label>
          <Input
            type="file"
            multiple
            accept=".pdf,image/*"
            onChange={handleLicenseDocsChange}
            aria-invalid={Boolean(errors.licenseDocs)}
          />
          {errors.licenseDocs && <p className="text-xs text-destructive">{errors.licenseDocs}</p>}
          {licenseFiles.length > 0 && (
            <ul className="mt-2 space-y-1">
              {licenseFiles.map((file) => (
                <li key={file.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <FileText className="size-3.5 shrink-0" />
                  <span className="truncate">{file.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-sm font-medium text-foreground">Additional Information</label>
        <textarea
          rows={3}
          value={values.additionalInfo}
          onChange={(e) => handleChange("additionalInfo", e.target.value)}
          placeholder="Brief bio, awards, or additional notes..."
          className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
      </div>

      {submitError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
          {submitError}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-teal-600 text-white hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Application"
          )}
        </Button>
      </div>
    </form>
  );
}
