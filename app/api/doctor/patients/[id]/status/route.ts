import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { AppointmentStatus } from "@/lib/doctor-db";

const VALID_STATUSES: AppointmentStatus[] = [
  "waiting",
  "in_progress",
  "completed",
  "cancelled",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid booking ID" }, { status: 400 });
    }

    const body = (await request.json()) as { status?: AppointmentStatus };
    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const db = await getDb();
    const updateDoc: Record<string, unknown> = {
      consultationStatus: body.status,
      updatedAt: new Date(),
    };
    if (body.status === "cancelled") {
      updateDoc.bookingStatus = "cancelled";
    }

    const result = await db.collection("booking").updateOne(
      {
        _id: new ObjectId(id),
        doctorId: session.user.id,
        paymentStatus: "paid",
      },
      { $set: updateDoc }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, status: body.status });
  } catch (error) {
    console.error("Failed to update patient status:", error);
    return NextResponse.json(
      { error: "Failed to update status" },
      { status: 500 }
    );
  }
}
