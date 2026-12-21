import { NextResponse } from "next/server";
import { getSpecialtiesWithCounts } from "@/lib/catalog";

export const dynamic = "force-dynamic";

/** GET /api/specialties — specialties with live doctor counts from MongoDB. */
export async function GET() {
  try {
    const specialties = await getSpecialtiesWithCounts();
    return NextResponse.json(
      { success: true, data: specialties },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/specialties failed:", error);
    return NextResponse.json(
      { success: false, message: "We couldn't load the specialties right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
