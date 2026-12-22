import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { getDb, getMongoClient } from "@/lib/mongodb";

export async function GET() {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as { id?: string; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const db = await getDb();

    const [doctorApps, clinicApps] = await Promise.all([
      db.collection("applydoctor").find({}).sort({ submittedAt: -1 }).toArray(),
      db.collection("applyclinic").find({}).sort({ submittedAt: -1 }).toArray(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        doctorApplications: doctorApps.map((doc) => ({
          ...doc,
          id: doc._id.toString(),
          _id: undefined,
        })),
        clinicApplications: clinicApps.map((doc) => ({
          ...doc,
          id: doc._id.toString(),
          _id: undefined,
        })),
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to load verification applications." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const user = session?.user as { id?: string; role?: string } | undefined;

    if (!user?.id) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    if (user.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Admin access required." },
        { status: 403 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const targetType = body.targetType;
    const id = String(body.id ?? "").trim();
    const decision = body.decision;
    const reviewNote = body.reviewNote ? String(body.reviewNote).trim() : undefined;

    if (
      (targetType !== "doctor" && targetType !== "clinic") ||
      !ObjectId.isValid(id) ||
      (decision !== "approved" && decision !== "rejected")
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid verification decision payload." },
        { status: 400 }
      );
    }

    const objectId = new ObjectId(id);
    const sourceCollectionName = targetType === "doctor" ? "applydoctor" : "applyclinic";
    const targetCollectionName = targetType === "doctor" ? "doctor" : "clinic";
    const now = new Date();

    if (decision === "rejected") {
      const db = await getDb();
      const result = await db.collection(sourceCollectionName).findOneAndUpdate(
        { _id: objectId, status: "pending" },
        {
          $set: {
            status: "rejected",
            reviewedBy: user.id,
            reviewedAt: now,
            ...(reviewNote ? { reviewNote } : {}),
            updatedAt: now,
          },
        },
        { returnDocument: "after" }
      );

      if (!result) {
        const existing = await db
          .collection(sourceCollectionName)
          .findOne({ _id: objectId }, { projection: { status: 1 } });
        if (!existing) {
          return NextResponse.json(
            { success: false, message: "Application not found." },
            { status: 404 }
          );
        }
        return NextResponse.json(
          { success: false, message: `Application is already ${existing.status}.` },
          { status: 409 }
        );
      }

      return NextResponse.json({
        success: true,
        data: { id, targetType, status: "rejected" },
      });
    }

    // Atomic approval using a MongoDB transaction
    const client = await getMongoClient();
    const db = await getDb();
    const mongoSession = client.startSession();

    try {
      let outcomeStatus = 200;
      let outcomeBody: Record<string, unknown> = {
        success: true,
        data: { id, targetType, status: "approved" },
      };

      await mongoSession.withTransaction(async () => {
        const sourceCol = db.collection(sourceCollectionName);
        const targetCol = db.collection(targetCollectionName);

        const app = await sourceCol.findOne(
          { _id: objectId },
          { session: mongoSession }
        );

        if (!app) {
          outcomeStatus = 404;
          outcomeBody = { success: false, message: "Application not found." };
          return;
        }

        if (app.status !== "pending") {
          outcomeStatus = 409;
          outcomeBody = {
            success: false,
            message: `Application is already ${app.status}.`,
          };
          return;
        }

        if (targetType === "doctor") {
          await targetCol.insertOne(
            {
              userId: app.userId,
              applicationId: app._id,
              name: app.fullName,
              email: app.email,
              phone: app.phone,
              specialtySlug: app.specialtySlug,
              specialtyName: app.specialtyName,
              qualifications: app.qualifications,
              licenseNumber: app.licenseNumber,
              experienceYears: app.experienceYears,
              consultationFee: app.consultationFee,
              workplace: app.workplace,
              workingArea: app.workingArea,
              bio: app.bio ?? "",
              image: app.image ?? null,
              verificationStatus: "approved",
              isSpecialistVerified: false,
              isSuspended: false,
              searchCount: 0,
              approvedAt: now,
              approvedBy: user.id,
              createdAt: now,
              updatedAt: now,
            },
            { session: mongoSession }
          );
        } else {
          await targetCol.insertOne(
            {
              userId: app.userId,
              applicationId: app._id,
              clinicName: app.clinicName,
              ownerName: app.ownerName,
              email: app.email,
              phone: app.phone,
              registrationNumber: app.registrationNumber,
              tradeLicenseNumber: app.tradeLicenseNumber,
              address: app.address,
              city: app.city,
              district: app.district,
              area: app.area,
              division: app.division,
              services: app.services ?? [],
              description: app.description ?? "",
              logoUrl: app.logoUrl ?? null,
              verificationStatus: "approved",
              isSuspended: false,
              approvedAt: now,
              approvedBy: user.id,
              createdAt: now,
              updatedAt: now,
            },
            { session: mongoSession }
          );
        }

        await sourceCol.deleteOne({ _id: objectId }, { session: mongoSession });
      });

      return NextResponse.json(outcomeBody, { status: outcomeStatus });
    } catch (err: unknown) {
      if ((err as { code?: number }).code === 11000) {
        return NextResponse.json(
          { success: false, message: "An approved profile already exists for this user." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { success: false, message: "Transaction failed while approving application." },
        { status: 500 }
      );
    } finally {
      await mongoSession.endSession();
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to process verification decision." },
      { status: 500 }
    );
  }
}
