let cachedToken: string | null = null;
let pendingToken: Promise<string | null> | null = null;

export function clearApiToken(): void {
  cachedToken = null;
}

/**
 * Fetches (and caches in memory) a Bearer JWT for the current Better Auth
 * session from the same-origin `/api/token` route.
 */
export async function getApiToken(force = false): Promise<string | null> {
  if (!force && cachedToken) return cachedToken;
  if (pendingToken) return pendingToken;

  pendingToken = (async () => {
    try {
      const res = await fetch("/api/token", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        cachedToken = null;
        return null;
      }
      const json = (await res.json()) as {
        data?: { token?: string };
        token?: string;
      };
      const token = json?.data?.token ?? json?.token ?? null;
      cachedToken = typeof token === "string" ? token : null;
      return cachedToken;
    } catch {
      cachedToken = null;
      return null;
    } finally {
      pendingToken = null;
    }
  })();

  return pendingToken;
}

/**
 * Browser-side fetch wrapper that attaches `Authorization: Bearer <jwt>`.
 * If the API replies 401, it refreshes the token once and retries.
 */
export async function authFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getApiToken();

  const send = (bearer: string | null) => {
    const headers = new Headers(init.headers);
    if (bearer) headers.set("Authorization", `Bearer ${bearer}`);
    return fetch(input, {
      ...init,
      headers,
      credentials: init.credentials ?? "include",
    });
  };

  let res = await send(token);
  if (res.status === 401) {
    clearApiToken();
    const refreshed = await getApiToken(true);
    if (refreshed && refreshed !== token) {
      res = await send(refreshed);
    }
  }
  return res;
}
