import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "../../../lib/stripe";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bookingId = body?.bookingId as string | undefined;
    const paymentMethod = (body?.paymentMethod as string | undefined) || "stripe";

    if (!bookingId) {
      return NextResponse.json(
        { error: "bookingId is required." },
        { status: 400 }
      );
    }

    if (paymentMethod !== "stripe") {
      return NextResponse.json(
        { error: "Selected payment method is not available yet." },
        { status: 400 }
      );
    }

    const cookieHeader = req.headers.get("cookie") || "";
    const validationRes = await fetch(
      `${API_BASE}/api/v1/booking/${bookingId}/checkout`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: cookieHeader,
        },
        body: JSON.stringify({ paymentMethod }),
      }
    );

    const validationJson = await validationRes.json();
    if (!validationRes.ok || !validationJson?.success) {
      return NextResponse.json(
        { error: validationJson?.message || "Booking is not eligible for payment." },
        { status: validationRes.status || 400 }
      );
    }

    const booking = validationJson.data;
    const amountInPaisa = Math.round(Number(booking.consultationFee || 0) * 100);
    if (amountInPaisa <= 0) {
      return NextResponse.json(
        { error: "Consultation fee must be greater than zero." },
        { status: 400 }
      );
    }

    const headersList = await headers();
    const origin = headersList.get("origin") || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: booking.patientEmail || undefined,
      line_items: [
        {
          price_data: {
            currency: "bdt",
            unit_amount: amountInPaisa,
            product_data: {
              name: `Consultation with ${booking.doctorName}`,
              description: `${booking.specialty} • ${booking.appointmentDate} (${booking.startTime} - ${booking.endTime}) • Ref: ${booking.bookingReference}`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        bookingId: String(booking._id),
        bookingReference: String(booking.bookingReference),
        patientId: String(booking.patientId),
      },
      success_url: `${origin}/patient/bookings/${booking._id}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/patient/bookings/${booking._id}?canceled=true`,
    });

    return NextResponse.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create checkout session.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
