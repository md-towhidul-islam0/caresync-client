import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { PrescriptionItem } from "@/lib/doctor-db";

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

    const body = (await request.json()) as {
      diagnosis?: string;
      consultationNotes?: string;
      prescriptions?: PrescriptionItem[];
    };

    const updateDoc: Record<string, unknown> = {
      updatedAt: new Date(),
    };

    if (typeof body.diagnosis === "string") {
      updateDoc.diagnosis = body.diagnosis;
    }
    if (typeof body.consultationNotes === "string") {
      updateDoc.consultationNotes = body.consultationNotes;
    }
    if (Array.isArray(body.prescriptions)) {
      updateDoc.prescriptions = body.prescriptions;
    }

    const db = await getDb();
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

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to save consultation:", error);
    return NextResponse.json(
      { error: "Failed to save consultation" },
      { status: 500 }
    );
  }
}
