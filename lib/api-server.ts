import { SignJWT } from "jose";
import { headers as nextHeaders } from "next/headers";
import { auth } from "@/lib/auth";

export interface ApiTokenUser {
  id: string;
  role?: string | null;
  email?: string | null;
  name?: string | null;
}

export const API_JWT_EXPIRES_IN =
  process.env.JWT_EXPIRES_IN?.trim() || "1h";

// Must match the API's JWT verifier (api/src/config/jwt.ts).
// Set JWT_SECRET to the same value in both .env files for production use.
export const JWT_DEV_FALLBACK_SECRET = "healthhelp-dev-jwt-secret-change-me";

const jwtSecret = process.env.JWT_SECRET?.trim() || JWT_DEV_FALLBACK_SECRET;

const secretKey = new TextEncoder().encode(jwtSecret);

export async function signApiTokenForUser(user: ApiTokenUser): Promise<string> {
  return new SignJWT({
    role: user.role || "patient",
    ...(user.email ? { email: user.email } : {}),
    ...(user.name ? { name: user.name } : {}),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime(API_JWT_EXPIRES_IN)
    .sign(secretKey);
}

export async function getServerSessionUser(
  requestHeaders?: Headers
): Promise<ApiTokenUser | null> {
  try {
    const headerSource = requestHeaders ?? (await nextHeaders());
    const session = await auth.api.getSession({
      headers: new Headers(headerSource as HeadersInit),
    });
    const user = session?.user as ApiTokenUser | undefined;
    return user?.id ? user : null;
  } catch {
    return null;
  }
}

export async function getServerApiToken(
  requestHeaders?: Headers
): Promise<string | null> {
  const user = await getServerSessionUser(requestHeaders);
  if (!user) return null;
  try {
    return await signApiTokenForUser(user);
  } catch {
    return null;
  }
}

/**
 * Server-side fetch that attaches a signed JWT for the current Better Auth
 * session. Use this in Server Components and Route Handlers only.
 */
export async function serverAuthFetch(
  input: string | URL,
  init: RequestInit = {},
  requestHeaders?: Headers
): Promise<Response> {
  const token = await getServerApiToken(requestHeaders);
  const headers = new Headers(init.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  return fetch(input, { ...init, headers });
}
