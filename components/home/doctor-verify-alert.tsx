import Link from "next/link";
import { headers } from "next/headers";
import { AlertCircle, ArrowRight, Clock, ShieldAlert } from "lucide-react";
import { auth } from "@/lib/auth";

type VerificationBannerState =
  | { kind: "hidden" }
  | { kind: "pending" }
  | { kind: "rejected"; reviewNote?: string }
  | { kind: "unverified" };

function normalizeVerificationStatus(
  status?: string
): "approved" | "pending" | "rejected" | "unverified" {
  if (status === "pending" || status === "rejected") {
    return status;
  }
  // Older approvals stored the typo "approve"; accept both values.
  if (status === "approved" || status === "approve") {
    return "approved";
  }
  return "unverified";
}

async function getDoctorVerificationState(): Promise<VerificationBannerState> {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({ headers: reqHeaders });
  const user = session?.user as
    | {
        id?: string;
        role?: string;
        isVerified?: boolean | string;
        verificationStatus?: string;
      }
    | undefined;
  if (!user?.id || user.role !== "doctor") {
    return { kind: "hidden" };
  }

  const status = normalizeVerificationStatus(user.verificationStatus);
  const locallyVerified =
    user.isVerified === true || user.isVerified === "true" || status === "approved";

  // A verified doctor should never see a verification banner.
  if (locallyVerified) {
    return { kind: "hidden" };
  }

  const fallbackState: VerificationBannerState =
    status === "pending"
      ? { kind: "pending" }
      : status === "rejected"
        ? { kind: "rejected" }
        : { kind: "unverified" };

  const apiBase =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:5000";

  try {
    // The verification status endpoint reads the user from `req.user` or
    // `?userId=`. Pass the authenticated session's user ID so the lookup uses
    // approved doctor/clinic profiles and pending/rejected applications.
    const res = await fetch(
      `${apiBase}/api/v1/verification/status?userId=${encodeURIComponent(user.id)}`,
      {
        headers: {
          cookie: reqHeaders.get("cookie") ?? "",
        },
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return fallbackState;
    }

    const payload = (await res.json()) as {
      success?: boolean;
      data?: VerificationBannerState;
    };

    const remote = payload.data;
    if (!remote) {
      return fallbackState;
    }

    // Approved doctor/clinic profiles in the API database mean verified.
    if (remote.kind === "hidden") {
      return { kind: "hidden" };
    }

    if (remote.kind === "pending" || remote.kind === "rejected") {
      return remote;
    }

    // Keep a more specific local state (pending/rejected) over a generic
    // "unverified" response.
    return fallbackState;
  } catch {
    return fallbackState;
  }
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
