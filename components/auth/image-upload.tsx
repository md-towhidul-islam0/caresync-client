import type { ChangeEvent } from "react";
import Image from "next/image";
import { ImagePlus, RefreshCw, Trash } from "lucide-react";
import { cn } from "@/lib/utils";

type ImageUploadProps = {
  id: string;
  preview: string | null;
  fileName?: string;
  error?: string;
  onChange: (file: File | null) => void;
};

export function ImageUpload({ id, preview, fileName, error, onChange }: ImageUploadProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    onChange(file);
  }

  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        Profile image <span className="font-normal text-slate-400">(optional)</span>
      </span>

      {preview ? (
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 p-3">
          <Image
            src={preview}
            alt="Profile preview"
            width={64}
            height={64}
            unoptimized
            className="size-16 rounded-lg object-cover ring-1 ring-slate-200"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor={id}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Change
              </label>
              <button
                type="button"
                onClick={() => onChange(null)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 text-xs font-medium text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <Trash className="size-3.5" aria-hidden="true" />
                Remove
              </button>
            </div>
            {fileName && (
              <p className="mt-2 truncate text-xs text-slate-400" title={fileName}>
                {fileName}
              </p>
            )}
          </div>
          <input
            id={id}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleChange}
          />
        </div>
      ) : (
        <label
          htmlFor={id}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed px-4 py-6 text-center transition-colors",
            error
              ? "border-red-300 bg-red-50/40"
              : "border-slate-300 hover:border-blue-400 hover:bg-blue-50/40"
          )}
        >
          <ImagePlus className="size-5 text-slate-400" aria-hidden="true" />
          <span className="text-sm font-medium text-slate-700">Upload a photo</span>
          <span className="text-xs text-slate-400">JPG, PNG or WebP · up to 2 MB</span>
          <input
            id={id}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleChange}
          />
        </label>
      )}

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}
