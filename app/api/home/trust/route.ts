import { NextResponse } from "next/server"
import { getHomeTrustData } from "@/lib/trust-db"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const data = await getHomeTrustData()
    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("Failed to load homepage trust data:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Unable to load trust metrics right now. Please try again.",
      },
      { status: 500 }
    )
  }
}
