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

    const fullName = String(body.fullName ?? "").trim();
    const email = String(body.email ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const qualifications = String(body.qualifications ?? "").trim();
    const specialization = String(body.specialization ?? "").trim();
    const licenseNumber = String(body.licenseNumber ?? "").trim();
    const experienceYears = Number(body.experienceYears);
    const consultationFee = Number(body.consultationFee);
    const workplace = String(body.workplace ?? "").trim();
    const workingArea = String(body.workingArea ?? "").trim();
    const bio = String(body.additionalInfo ?? "").trim();
    const image = body.image ? String(body.image) : null;
    const documents = Array.isArray(body.documents) ? body.documents : [];

    if (
      !fullName ||
      !EMAIL_REGEX.test(email) ||
      !PHONE_REGEX.test(phone) ||
      !qualifications ||
      !specialization ||
      !licenseNumber ||
      Number.isNaN(experienceYears) ||
      experienceYears < 0 ||
      Number.isNaN(consultationFee) ||
      consultationFee <= 0 ||
      !workplace ||
      !workingArea ||
      documents.length === 0
    ) {
      return NextResponse.json(
        { success: false, message: "Please complete all required fields and upload at least one document." },
        { status: 400 }
      );
    }

    const db = await getDb();
    const existingPending = await db
      .collection("applydoctor")
      .findOne({ userId: user.id, status: "pending" }, { projection: { _id: 1 } });

    if (existingPending) {
      return NextResponse.json(
        { success: false, message: "You already have a pending doctor verification application." },
        { status: 409 }
      );
    }

    const now = new Date();
    const specialtySlug = specialization.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

    const result = await db.collection("applydoctor").insertOne({
      userId: user.id,
      fullName,
      email,
      phone,
      specialtySlug,
      specialtyName: specialization,
      qualifications,
      licenseNumber,
      experienceYears,
      consultationFee,
      workplace,
      workingArea,
      bio,
      image,
      documents: documents.map((doc: Record<string, unknown>) => ({
        title: String(doc.title ?? "Document"),
        type: "license",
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
        { success: false, message: "You already have a pending doctor verification application." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { success: false, message: "Failed to submit doctor verification application." },
      { status: 500 }
    );
  }
}
