"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Phone,
  Stethoscope,
  Timer,
  User,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BookingData,
  PAYMENT_PROVIDERS,
  PaymentMethod,
} from "@/lib/payments";
import { cn } from "@/lib/utils";
import { authFetch } from "@/lib/api-client";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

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

export default function BookingDetailsPage() {
  const params = useParams<{ bookingId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookingId = params?.bookingId;

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe");
  const [isPaying, setIsPaying] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const verifiedSessionRef = useRef<string | null>(null);

  const fetchBooking = useCallback(async () => {
    if (!bookingId) return;
    try {
      const res = await authFetch(`${API_BASE}/api/v1/booking/${bookingId}`, {
        credentials: "include",
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.message || "Failed to load booking details.");
        return;
      }
      setBooking(json.data);
    } catch {
      setError("Network error while loading booking details.");
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    fetchBooking();
  }, [fetchBooking]);

  // Verify Stripe Checkout session when returning from Stripe
  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    const canceled = searchParams.get("canceled");

    if (canceled === "true") {
      setPaymentNotice(
        "Payment was cancelled. You can complete payment before the timer expires."
      );
    }

    if (
      !sessionId ||
      !bookingId ||
      !booking ||
      booking.paymentStatus === "paid" ||
      verifiedSessionRef.current === sessionId
    ) {
      return;
    }

    verifiedSessionRef.current = sessionId;
    setIsVerifying(true);
    fetch(`/api/bookings/${bookingId}/verify-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && json?.data) {
          setBooking(json.data);
          setPaymentNotice("Payment verified and confirmed.");
          router.replace(`/patient/bookings/${bookingId}`);
        } else {
          setPaymentNotice(
            json?.error || "Could not verify payment. Please try again."
          );
        }
      })
      .catch(() => {
        setPaymentNotice("Error verifying payment status.");
      })
      .finally(() => {
        setIsVerifying(false);
      });
  }, [searchParams, bookingId, booking?.paymentStatus, router]);

  // Live countdown timer driven by backend expiresAt
  useEffect(() => {
    if (!booking || booking.paymentStatus === "paid") {
      setRemainingMs(0);
      return;
    }

    const updateTimer = () => {
      const diff = new Date(booking.expiresAt).getTime() - Date.now();
      setRemainingMs(Math.max(0, diff));
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [booking]);

  const isExpired =
    booking?.paymentStatus === "unpaid" &&
    (booking.bookingStatus === "expired" || remainingMs <= 0);

  const handlePayNow = async () => {
    if (!booking || booking.paymentStatus === "paid" || isExpired || isPaying) {
      return;
    }

    setIsPaying(true);
    setPaymentNotice(null);
    try {
      const res = await fetch("/api/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking._id,
          paymentMethod,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.url) {
        setPaymentNotice(json?.error || "Unable to start payment session.");
        return;
      }
      window.location.href = json.url;
    } catch {
      setPaymentNotice("Network error while starting checkout.");
    } finally {
      setIsPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-teal-600 dark:text-teal-400" />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl p-6">
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/60 dark:bg-rose-950/40">
          <AlertCircle className="mx-auto size-10 text-rose-500 dark:text-rose-400" />
          <h1 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
            Booking Unavailable
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {error || "We could not find this booking."}
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push("/patient/appointments")}
          >
            Back to Appointments
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.push("/patient/appointments")}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
        >
          <ArrowLeft className="size-4" />
          Back to Appointments
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Ref: {booking.bookingReference}
          </span>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold capitalize",
              booking.paymentStatus === "paid"
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                : isExpired
                  ? "bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                  : "bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
            )}
          >
            {booking.paymentStatus === "paid"
              ? "Paid"
              : isExpired
                ? "Unpaid • Expired"
                : "Unpaid"}
          </span>
        </div>
      </div>

      {paymentNotice && (
        <div
          className={cn(
            "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm",
            booking.paymentStatus === "paid"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
          )}
        >
          {booking.paymentStatus === "paid" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{paymentNotice}</span>
        </div>
      )}

      {isVerifying && (
        <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 dark:border-teal-900/60 dark:bg-teal-950/40 dark:text-teal-300">
          <Loader2 className="size-4 animate-spin" />
          <span>Verifying your payment with Stripe...</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Booking Details */}
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Appointment Details
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Created on {new Date(booking.createdAt).toLocaleString()}
            </p>

            {/* Doctor & Schedule */}
            <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 dark:border-slate-800">
              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Doctor
                </p>
                <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <Stethoscope className="size-4 text-teal-600 dark:text-teal-400" />
                  {booking.doctorName}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-400">{booking.specialty}</p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  Schedule
                </p>
                <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
                  <Calendar className="size-4 text-teal-600 dark:text-teal-400" />
                  {booking.appointmentDate} ({booking.weekday})
                </p>
                <p className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Clock className="size-4 text-slate-400 dark:text-slate-500" />
                  {formatTime12h(booking.startTime)} -{" "}
                  {formatTime12h(booking.endTime)} ({booking.visitDuration} min)
                </p>
              </div>
            </div>

            {/* Clinic / Chamber */}
            <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Clinic &amp; Consultation
              </p>
              <div className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                <p className="flex items-center gap-2 font-medium text-slate-900 dark:text-slate-100">
                  <Building2 className="size-4 text-teal-600 dark:text-teal-400" />
                  {booking.clinicName}
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <MapPin className="size-4 text-slate-400 dark:text-slate-500" />
                  {booking.chamberAddress}
                </p>
                <p className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                  <Video className="size-4 text-slate-400 dark:text-slate-500" />
                  {booking.consultationType === "online"
                    ? "Online Consultation"
                    : "In-person Consultation"}
                </p>
              </div>
            </div>

            {/* Patient Details */}
            <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                Patient Information
              </p>
              <div className="mt-2 grid gap-2 text-sm text-slate-700 sm:grid-cols-2 dark:text-slate-300">
                <p className="flex items-center gap-2">
                  <User className="size-4 text-slate-400 dark:text-slate-500" />
                  {booking.patientName}
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="size-4 text-slate-400 dark:text-slate-500" />
                  {booking.patientPhone}
                </p>
                {booking.patientEmail && (
                  <p className="text-slate-600 sm:col-span-2 dark:text-slate-400">
                    {booking.patientEmail}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Payment Summary & Action */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Payment Summary
            </h2>

            <div className="mt-4 flex items-baseline justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
              <span className="text-sm text-slate-600 dark:text-slate-400">Consultation Fee</span>
              <span className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                {booking.consultationFee} {booking.currency}
              </span>
            </div>

            {booking.paymentStatus === "paid" ? (
              <div className="mt-4 space-y-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="size-4" />
                  Payment Completed
                </div>
                {booking.paidAt && (
                  <p className="text-xs text-emerald-700 dark:text-emerald-400">
                    Paid on {new Date(booking.paidAt).toLocaleString()}
                  </p>
                )}
                {booking.stripeSessionId && (
                  <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">
                    Session: {booking.stripeSessionId}
                  </p>
                )}
              </div>
            ) : (
              <>
                {/* Countdown Timer */}
                <div
                  className={cn(
                    "mt-4 rounded-xl border p-3.5",
                    isExpired
                      ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                      : "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                  )}
                >
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide">
                    <span className="flex items-center gap-1.5">
                      <Timer className="size-4" />
                      {isExpired ? "Payment Time Expired" : "Time Remaining"}
                    </span>
                    {!isExpired && (
                      <span className="font-mono text-sm font-bold">
                        {formatCountdown(remainingMs)}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs opacity-85">
                    {isExpired
                      ? "This booking has expired and can no longer be paid. Please create a new booking."
                      : "Complete your payment before the timer expires to confirm your slot."}
                  </p>
                </div>

                {/* Payment Providers */}
                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Select Payment Method
                  </p>
                  {PAYMENT_PROVIDERS.map((provider) => (
                    <button
                      key={provider.id}
                      type="button"
                      disabled={!provider.available || isExpired}
                      onClick={() =>
                        provider.available && setPaymentMethod(provider.id)
                      }
                      className={cn(
                        "flex w-full items-start justify-between rounded-xl border p-3 text-left transition-colors",
                        !provider.available
                          ? "cursor-not-allowed border-slate-200 bg-slate-50 opacity-60 dark:border-slate-700 dark:bg-slate-800/60"
                          : paymentMethod === provider.id
                            ? "border-teal-600 bg-teal-50/50 dark:bg-teal-950/40"
                            : "border-slate-200 hover:border-teal-300 dark:border-slate-700 dark:hover:border-teal-600"
                      )}
                    >
                      <div>
                        <p className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          <CreditCard className="size-4 text-teal-600 dark:text-teal-400" />
                          {provider.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {provider.description}
                        </p>
                      </div>
                      {provider.badge && (
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                          {provider.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                <Button
                  type="button"
                  disabled={isExpired || isPaying}
                  onClick={handlePayNow}
                  className="mt-5 w-full bg-teal-600 text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isPaying ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Redirecting to Stripe...
                    </>
                  ) : isExpired ? (
                    "Payment Time Expired"
                  ) : (
                    `Pay Now (${booking.consultationFee} ${booking.currency})`
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
