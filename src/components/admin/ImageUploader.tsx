"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";

interface ImageUploaderProps {
  label: string;
  folder: "portrait" | "projects";
  value: string | null;
  onChange: (nextUrl: string | null) => void;
}

/** Secure admin-only image uploader connected to /api/admin/upload (portfolio-media bucket). */
export function ImageUploader({
  label,
  folder,
  value,
  onChange,
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json()) as { url?: string; error?: string };

      if (!response.ok || !data.url) {
        setError(data.error ?? "Upload failed.");
        return;
      }

      onChange(data.url);
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-white/10 bg-black/30 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          {label}
        </span>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 font-mono text-[11px] text-rose-300 hover:underline"
          >
            <Trash2 className="h-3 w-3" aria-hidden="true" />
            <span>Remove</span>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-black/50">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImagePlus className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 space-y-1.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/10 px-3 py-1.5 font-mono text-xs text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-secondary)]/20">
            <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploading ? "Uploading..." : "Choose JPG / PNG / WEBP"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={uploading}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <p className="text-[11px] text-[var(--text-muted)]">
            Max 5 MB. Stored securely in Supabase Storage (<code>portfolio-media</code>).
          </p>
        </div>
      </div>

      {error && (
        <p role="alert" className="font-mono text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
