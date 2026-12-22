import Link from "next/link";
import { headers } from "next/headers";
import { AlertCircle, ArrowRight, Clock, ShieldAlert } from "lucide-react";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

type VerificationBannerState =
  | { kind: "hidden" }
  | { kind: "pending" }
  | { kind: "rejected"; reviewNote?: string }
  | { kind: "unverified" };

async function getDoctorVerificationState(): Promise<VerificationBannerState> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user as { id?: string; role?: string } | undefined;

  if (!user?.id || user.role !== "doctor") {
    return { kind: "hidden" };
  }

  const db = await getDb();
  const userId = user.id;

  const [approvedDoctor, approvedClinic] = await Promise.all([
    db.collection("doctor").findOne({ userId }, { projection: { _id: 1 } }),
    db.collection("clinic").findOne({ userId }, { projection: { _id: 1 } }),
  ]);

  if (approvedDoctor || approvedClinic) {
    return { kind: "hidden" };
  }

  const [latestDoctorApp, latestClinicApp] = await Promise.all([
    db
      .collection("applydoctor")
      .findOne(
        { userId },
        { sort: { submittedAt: -1 }, projection: { status: 1, reviewNote: 1 } }
      ),
    db
      .collection("applyclinic")
      .findOne(
        { userId },
        { sort: { submittedAt: -1 }, projection: { status: 1, reviewNote: 1 } }
      ),
  ]);

  if (
    latestDoctorApp?.status === "pending" ||
    latestClinicApp?.status === "pending"
  ) {
    return { kind: "pending" };
  }

  if (
    latestDoctorApp?.status === "rejected" ||
    latestClinicApp?.status === "rejected"
  ) {
    const reviewNote =
      latestDoctorApp?.status === "rejected"
        ? (latestDoctorApp.reviewNote as string | undefined)
        : (latestClinicApp?.reviewNote as string | undefined);
    return { kind: "rejected", reviewNote };
  }

  return { kind: "unverified" };
}

export async function DoctorVerifyAlert() {
  const state = await getDoctorVerificationState();

  if (state.kind === "hidden") {
    return null;
  }

  if (state.kind === "pending") {
    return (
      <div className="border-b border-amber-200 bg-amber-50/90 dark:border-amber-900/60 dark:bg-amber-950/40">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-3 sm:items-center">
            <Clock className="mt-0.5 size-5 shrink-0 text-amber-600 sm:mt-0 dark:text-amber-400" />
            <p className="text-sm font-medium text-amber-900 dark:text-amber-100">
              <span className="font-semibold">Verification Pending:</span> Your
              verification application is currently under admin review. We will
              notify you once it is processed.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (state.kind === "rejected") {
    return (
      <div className="border-b border-rose-200 bg-rose-50/90 dark:border-rose-900/60 dark:bg-rose-950/40">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-start gap-3 sm:items-center">
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-600 sm:mt-0 dark:text-rose-400" />
            <p className="text-sm font-medium text-rose-900 dark:text-rose-100">
              <span className="font-semibold">Application Rejected:</span>{" "}
              {state.reviewNote
                ? state.reviewNote
                : "Your previous verification application was not approved. Please review your details and submit a new application."}
            </p>
          </div>
          <Link
            href="/doctor/verify"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600"
          >
            Verify Now
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="border-b border-teal-200 bg-teal-50/90 dark:border-teal-900/60 dark:bg-teal-950/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 sm:items-center">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-teal-600 sm:mt-0 dark:text-teal-400" />
          <p className="text-sm font-medium text-teal-950 dark:text-teal-100">
            <span className="font-semibold">Complete Your Verification:</span>{" "}
            Verify your doctor or clinic profile to appear in search results and
            accept patient appointments.
          </p>
        </div>
        <Link
          href="/doctor/verify"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
        >
          Verify Now
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </div>
  );
}
