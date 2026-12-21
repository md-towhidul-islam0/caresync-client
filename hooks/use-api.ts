"use client";

import { useCallback, useEffect, useState } from "react";

export type ApiEnvelope<T> =
  | { success: true; data: T }
  | { success: false; message?: string };

export type ApiState<T> =
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; message: string };

const FALLBACK_ERROR = "We couldn't load this right now. Please check your connection and try again.";

/**
 * Fetches a JSON endpoint that follows the `{ success, data | message }` envelope.
 * Exposes `loading`, `success` and `error` states plus a `retry` callback.
 */
export function useApi<T>(url: string) {
  const [state, setState] = useState<ApiState<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          cache: "no-store",
          headers: { Accept: "application/json" },
        });

        let payload: ApiEnvelope<T> | null = null;
        try {
          payload = (await response.json()) as ApiEnvelope<T>;
        } catch {
          payload = null;
        }

        if (!response.ok || !payload?.success) {
          const message = payload && !payload.success && payload.message ? payload.message : FALLBACK_ERROR;
          throw new Error(message);
        }

        setState({ status: "success", data: payload.data });
      } catch (error) {
        if (controller.signal.aborted) return;
        // fetch() rejects with TypeError for network/CORS failures; show a friendly message then.
        const message =
          error instanceof TypeError
            ? FALLBACK_ERROR
            : error instanceof Error && error.message
              ? error.message
              : FALLBACK_ERROR;
        setState({ status: "error", message });
      }
    }

    void load();
    return () => controller.abort();
  }, [url, attempt]);

  return { state, retry };
}
