import { NextResponse } from "next/server";
import { getTopDoctors } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const DEFAULT_LIMIT = 4;
const MAX_LIMIT = 12;

/** GET /api/doctors/top?limit=4 — most-searched public doctors. */
export async function GET(request: Request) {
  const rawLimit = new URL(request.url).searchParams.get("limit");
  const parsedLimit = rawLimit === null ? DEFAULT_LIMIT : Number(rawLimit);
  const limit = Number.isFinite(parsedLimit)
    ? Math.min(Math.max(Math.trunc(parsedLimit), 1), MAX_LIMIT)
    : DEFAULT_LIMIT;

  try {
    const doctors = await getTopDoctors(limit);
    return NextResponse.json(
      { success: true, data: doctors },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("GET /api/doctors/top failed:", error);
    return NextResponse.json(
      { success: false, message: "We couldn't load the top searched doctors right now." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
