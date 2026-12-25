"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Clock, FileText, Image as ImageIcon, Loader2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadImageToImgbb } from "@/lib/upload";
import { Input } from "@/components/ui/input";
import { authClient, useSession } from "@/lib/auth-client";

interface ClinicVerificationFormProps {
  onBack: () => void;
}

interface ClinicFormValues {
  clinicName: string;
  authorizedPerson: string;
  email: string;
  phone: string;
  address: string;
  division: string;
  district: string;
  area: string;
  departments: string;
  tradeLicenseNumber: string;
  registrationNumber: string;
  additionalInfo: string;
}

type ClinicFormErrors = Partial<Record<keyof ClinicFormValues | "registrationDocs", string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{8,20}$/;

export function ClinicVerificationForm({ onBack }: ClinicVerificationFormProps) {
  const [values, setValues] = useState<ClinicFormValues>({
    clinicName: "",
    authorizedPerson: "",
    email: "",
    phone: "",
    address: "",
    division: "",
    district: "",
    area: "",
    departments: "",
    tradeLicenseNumber: "",
    registrationNumber: "",
    additionalInfo: "",
  });

  const router = useRouter();
  const { data: session } = useSession();
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoName, setLogoName] = useState<string>("");
  const [registrationFiles, setRegistrationFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<ClinicFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleChange = (field: keyof ClinicFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const [logoUrl, setLogoUrl] = useState<string | undefined>(undefined);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoName(file.name);
    setLogoPreview(URL.createObjectURL(file));
    try {
      const url = await uploadImageToImgbb(file);
      setLogoUrl(url);
    } catch {
      // ignore upload error on optional logo
    }
  };

  const handleRegistrationDocsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setRegistrationFiles(files);
    setErrors((prev) => ({ ...prev, registrationDocs: undefined }));
  };

  const validate = (): boolean => {
    const nextErrors: ClinicFormErrors = {};

    if (!values.clinicName.trim()) nextErrors.clinicName = "Clinic / hospital name is required.";
    if (!values.authorizedPerson.trim()) nextErrors.authorizedPerson = "Authorized person name is required.";
    if (!values.email.trim()) {
      nextErrors.email = "Contact email is required.";
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!values.phone.trim()) {
      nextErrors.phone = "Contact phone is required.";
    } else if (!PHONE_REGEX.test(values.phone.trim())) {
      nextErrors.phone = "Enter a valid phone number.";
    }
    if (!values.address.trim()) nextErrors.address = "Clinic address is required.";
    if (!values.division.trim()) nextErrors.division = "Division is required.";
    if (!values.district.trim()) nextErrors.district = "District is required.";
    if (!values.area.trim()) nextErrors.area = "Area is required.";
    if (!values.departments.trim()) nextErrors.departments = "Available departments / specialties are required.";
    if (!values.tradeLicenseNumber.trim()) nextErrors.tradeLicenseNumber = "Trade license number is required.";
    if (!values.registrationNumber.trim()) nextErrors.registrationNumber = "Clinic registration number is required.";
    if (registrationFiles.length === 0) {
      nextErrors.registrationDocs = "Please upload clinic registration documents.";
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
      const response = await fetch(`${apiBase}/api/v1/verification/clinic`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          userId: session?.user?.id ?? "",
          logoUrl: logoName ? `/uploads/clinics/${logoName}` : null,
          documents: registrationFiles.map((file) => ({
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
          Your clinic verification application has been submitted and is now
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
          <h2 className="text-xl font-bold text-foreground">Clinic Verification Form</h2>
          <p className="text-sm text-muted-foreground">
            Provide your clinic registration, location, and department details.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft className="size-4" />
          Back
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Clinic / Hospital Name *</label>
          <Input
            value={values.clinicName}
            onChange={(e) => handleChange("clinicName", e.target.value)}
            placeholder="HealthHelp Specialized Clinic"
            aria-invalid={Boolean(errors.clinicName)}
          />
          {errors.clinicName && <p className="text-xs text-destructive">{errors.clinicName}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Owner / Authorized Person Name *</label>
          <Input
            value={values.authorizedPerson}
            onChange={(e) => handleChange("authorizedPerson", e.target.value)}
            placeholder="Md. Tariqul Islam"
            aria-invalid={Boolean(errors.authorizedPerson)}
          />
          {errors.authorizedPerson && <p className="text-xs text-destructive">{errors.authorizedPerson}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Contact Email *</label>
          <Input
            type="email"
            value={values.email}
            onChange={(e) => handleChange("email", e.target.value)}
            placeholder="clinic@example.com"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Contact Phone *</label>
          <Input
            value={values.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            placeholder="+880 1812-000000"
            aria-invalid={Boolean(errors.phone)}
          />
          {errors.phone && <p className="text-xs text-destructive">{errors.phone}</p>}
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-sm font-medium text-foreground">Clinic Address *</label>
          <Input
            value={values.address}
            onChange={(e) => handleChange("address", e.target.value)}
            placeholder="House 12, Road 5, Dhanmondi"
            aria-invalid={Boolean(errors.address)}
          />
          {errors.address && <p className="text-xs text-destructive">{errors.address}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Division *</label>
          <Input
            value={values.division}
            onChange={(e) => handleChange("division", e.target.value)}
            placeholder="Dhaka"
            aria-invalid={Boolean(errors.division)}
          />
          {errors.division && <p className="text-xs text-destructive">{errors.division}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">District *</label>
          <Input
            value={values.district}
            onChange={(e) => handleChange("district", e.target.value)}
            placeholder="Dhaka"
            aria-invalid={Boolean(errors.district)}
          />
          {errors.district && <p className="text-xs text-destructive">{errors.district}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Area *</label>
          <Input
            value={values.area}
            onChange={(e) => handleChange("area", e.target.value)}
            placeholder="Dhanmondi"
            aria-invalid={Boolean(errors.area)}
          />
          {errors.area && <p className="text-xs text-destructive">{errors.area}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Available Departments / Specialties *</label>
          <Input
            value={values.departments}
            onChange={(e) => handleChange("departments", e.target.value)}
            placeholder="Cardiology, Neurology, Pediatrics"
            aria-invalid={Boolean(errors.departments)}
          />
          {errors.departments && <p className="text-xs text-destructive">{errors.departments}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Trade License Number *</label>
          <Input
            value={values.tradeLicenseNumber}
            onChange={(e) => handleChange("tradeLicenseNumber", e.target.value)}
            placeholder="TRAD/DSCC/012345"
            aria-invalid={Boolean(errors.tradeLicenseNumber)}
          />
          {errors.tradeLicenseNumber && <p className="text-xs text-destructive">{errors.tradeLicenseNumber}</p>}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium text-foreground">Clinic Registration Number *</label>
          <Input
            value={values.registrationNumber}
            onChange={(e) => handleChange("registrationNumber", e.target.value)}
            placeholder="DGHS-CL-98765"
            aria-invalid={Boolean(errors.registrationNumber)}
          />
          {errors.registrationNumber && <p className="text-xs text-destructive">{errors.registrationNumber}</p>}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 rounded-lg border border-dashed border-border p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <ImageIcon className="size-4 text-teal-600 dark:text-teal-400" />
            Clinic Logo (Optional)
          </label>
          <Input type="file" accept="image/*" onChange={handleLogoChange} />
          {logoPreview && (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={logoPreview}
                alt="Clinic logo preview"
                className="size-12 rounded-lg object-cover ring-1 ring-border"
              />
              <span className="truncate text-xs text-muted-foreground">{logoName}</span>
            </div>
          )}
        </div>

        <div className="space-y-2 rounded-lg border border-dashed border-border p-4">
          <label className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Upload className="size-4 text-teal-600 dark:text-teal-400" />
            Registration Documents Upload *
          </label>
          <Input
            type="file"
            multiple
            accept=".pdf,image/*"
            onChange={handleRegistrationDocsChange}
            aria-invalid={Boolean(errors.registrationDocs)}
          />
          {errors.registrationDocs && <p className="text-xs text-destructive">{errors.registrationDocs}</p>}
          {registrationFiles.length > 0 && (
            <ul className="mt-2 space-y-1">
              {registrationFiles.map((file) => (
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
          placeholder="Operating hours, facilities, or additional notes..."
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
