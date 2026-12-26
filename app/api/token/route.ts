import { NextRequest, NextResponse } from "next/server";
import {
  API_JWT_EXPIRES_IN,
  getServerSessionUser,
  signApiTokenForUser,
} from "@/lib/api-server";

export const dynamic = "force-dynamic";

/**
 * POST /api/token
 * Issues a short-lived Bearer JWT for the signed-in Better Auth user.
 * The browser then sends this token to the Express API.
 */
export async function POST(req: NextRequest) {
  try {
    const user = await getServerSessionUser(req.headers);
    if (!user?.id) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const token = await signApiTokenForUser(user);
    return NextResponse.json({
      success: true,
      data: {
        token,
        tokenType: "Bearer",
        expiresIn: API_JWT_EXPIRES_IN,
        user: {
          id: user.id,
          role: user.role || "patient",
          email: user.email ?? null,
          name: user.name ?? null,
        },
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Failed to issue access token." },
      { status: 500 }
    );
  }
}
