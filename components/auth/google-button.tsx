"use client";

import { LoaderCircle } from "lucide-react";
import { GoogleIcon } from "@/components/auth/google-icon";

type GoogleButtonProps = {
  label: string;
  loadingLabel: string;
  loading: boolean;
  onClick: () => void;
};

export function GoogleButton({ label, loadingLabel, loading, onClick }: GoogleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:pointer-events-none disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800"
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <GoogleIcon className="size-4" />
      )}
      {loading ? loadingLabel : label}
    </button>
  );
}
