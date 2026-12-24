import { NextRequest, NextResponse } from "next/server";
import { stripe } from "../../../../../lib/stripe";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  try {
    const { bookingId } = await context.params;
    const body = await req.json();
    const sessionId = body?.sessionId as string | undefined;

    if (!sessionId) {
      return NextResponse.json(
        { error: "sessionId is required." },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.metadata?.bookingId !== bookingId) {
      return NextResponse.json(
        { error: "Session does not match this booking." },
        { status: 400 }
      );
    }

    if (session.payment_status !== "paid") {
      return NextResponse.json(
        { error: "Payment has not been completed." },
        { status: 402 }
      );
    }

    const verifyRes = await fetch(
      `${API_BASE}/api/v1/booking/${bookingId}/verify-payment`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.INTERNAL_API_SECRET
            ? { "x-internal-secret": process.env.INTERNAL_API_SECRET }
            : {}),
        },
        body: JSON.stringify({
          stripeSessionId: session.id,
          stripePaymentIntentId:
            typeof session.payment_intent === "string"
              ? session.payment_intent
              : session.payment_intent?.id,
          paymentMethod: "stripe",
        }),
      }
    );

    const verifyJson = await verifyRes.json();
    if (!verifyRes.ok || !verifyJson?.success) {
      return NextResponse.json(
        { error: verifyJson?.message || "Failed to verify payment." },
        { status: verifyRes.status || 500 }
      );
    }

    return NextResponse.json({ success: true, data: verifyJson.data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
