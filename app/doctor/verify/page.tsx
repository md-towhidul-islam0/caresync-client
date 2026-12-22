"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, ShieldCheck, Stethoscope } from "lucide-react";
import { DoctorVerificationForm } from "@/components/verification/doctor-verification-form";
import { ClinicVerificationForm } from "@/components/verification/clinic-verification-form";

type VerificationType = "doctor" | "clinic" | null;

export default function DoctorVerifyPage() {
  const [selectedType, setSelectedType] = useState<VerificationType>(null);

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-xl bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Account Verification
            </h1>
            <p className="text-sm text-muted-foreground">
              Choose how you would like to verify your HealthHelp account.
            </p>
          </div>
        </div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Back to Home
        </Link>
      </div>

      {selectedType === null ? (
        <div className="grid gap-5 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setSelectedType("doctor")}
            className="group flex flex-col items-start rounded-xl border border-border bg-card p-6 text-left shadow-xs transition-all hover:border-teal-500 hover:shadow-md dark:hover:border-teal-400"
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950 dark:text-teal-400">
              <Stethoscope className="size-6" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              Verify as Doctor
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Submit your BMDC registration, medical qualifications, and
              practice details for individual doctor verification.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setSelectedType("clinic")}
            className="group flex flex-col items-start rounded-xl border border-border bg-card p-6 text-left shadow-xs transition-all hover:border-teal-500 hover:shadow-md dark:hover:border-teal-400"
          >
            <div className="mb-4 flex size-12 items-center justify-center rounded-lg bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white dark:bg-teal-950 dark:text-teal-400">
              <Building2 className="size-6" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">
              Verify as Clinic
            </h2>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Submit your clinic trade license, DGHS registration, and
              department details for clinic or hospital verification.
            </p>
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
          {selectedType === "doctor" ? (
            <DoctorVerificationForm onBack={() => setSelectedType(null)} />
          ) : (
            <ClinicVerificationForm onBack={() => setSelectedType(null)} />
          )}
        </div>
      )}
    </main>
  );
}
