"use client";

import { useEffect, useRef } from "react";
import { getOAuthErrorMessage } from "@/lib/auth-errors";

type ToastInput = {
  title: string;
  description?: string;
  variant?: "success" | "info";
};

// Shows a toast when an OAuth callback redirects back with `?error=<code>`
// and removes the error params so refreshing does not repeat the toast.
export function useOAuthErrorToast(toast: (input: ToastInput) => void, title: string) {
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    if (!error) return;

    toast({ title, description: getOAuthErrorMessage(error), variant: "info" });

    params.delete("error");
    params.delete("error_description");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`
    );
  }, [toast, title]);
}
