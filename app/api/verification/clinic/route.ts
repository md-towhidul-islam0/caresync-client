import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s\-()]{8,20}$/;

export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as { id?: string; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (user.role !== "doctor") {
      return NextResponse.json(
        { success: false, message: "Only doctor-role accounts can submit verification." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;

    const clinicName = String(body.clinicName ?? "").trim();
    const ownerName = String(body.authorizedPerson ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const address = String(body.address ?? "").trim();
    const division = String(body.division ?? "").trim();
    const district = String(body.district ?? "").trim();
    const area = String(body.area ?? "").trim();
    const departmentsRaw = String(body.departments ?? "").trim();
    const tradeLicenseNumber = String(body.tradeLicenseNumber ?? "").trim();
    const registrationNumber = String(body.registrationNumber ?? "").trim();
    const description = String(body.additionalInfo ?? "").trim();
    const logoUrl = body.logoUrl ? String(body.logoUrl) : null;
    const documents = Array.isArray(body.documents) ? body.documents : [];

    if (
      !clinicName ||
      !ownerName ||
      !EMAIL_REGEX.test(email) ||
      !PHONE_REGEX.test(phone) ||
      !address ||
      !division ||
      !district ||
      !area ||
      !departmentsRaw ||
      !tradeLicenseNumber ||
      !registrationNumber ||
      documents.length === 0
    ) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields and upload registration documents." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existingPending = await db
      .collection("applyclinic")
      .findOne({ userId: user.id, status: "pending" }, { projection: { _id: 1 } });

    if (existingPending) {
      return NextResponse.json(
        { success: false, message: "You already have a pending clinic verification application." },
        { status: 409 }
      );
    }

    const now = new Date();
    const services = departmentsRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const result = await db.collection("applyclinic").insertOne({
      userId: user.id,
      clinicName,
      ownerName,
      email,
      phone,
      registrationNumber,
      tradeLicenseNumber,
      address,
      city: district,
      district,
      area,
      division,
      services,
      description,
      logoUrl,
      documents: documents.map((doc: Record<string, unknown>) => ({
        title: String(doc.title ?? "Document"),
        type: "registration",
        url: String(doc.url ?? ""),
      })),
      status: "pending",
      submittedAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { success: true, data: { id: result.insertedId.toString(), status: "pending" } },
      { status: 201 }
    );
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000) {
      return NextResponse.json(
        { success: false, message: "You already have a pending clinic verification application." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to submit clinic verification application." },
      { status: 500 }
    );
  }
}
