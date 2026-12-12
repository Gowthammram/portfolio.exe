"use client";

import { useState, type ChangeEvent } from "react";
import { CheckCircle2, ImagePlus, Trash2, UploadCloud } from "lucide-react";

interface ImageUploaderProps {
  label: string;
  folder: "portrait" | "projects";
  value: string | null;
  onChange: (nextUrl: string | null) => void;
}

const DIRECT_UPLOAD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
// Keep uploads safely below Vercel's 4.5 MB serverless request body limit.
const TARGET_MAX_UPLOAD_BYTES = 3.5 * 1024 * 1024;
const MAX_DIMENSION_PX = 1600;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

function loadBitmapOrImage(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file)
      .then((bitmap) => ({
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => {
          ctx.drawImage(bitmap, 0, 0, w, h);
        },
        cleanup: () => bitmap.close(),
      }))
      .catch(() => loadViaHtmlImage(file));
  }
  return loadViaHtmlImage(file);
}

function loadViaHtmlImage(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        draw: (ctx, w, h) => {
          ctx.drawImage(img, 0, 0, w, h);
        },
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unsupported image format in this browser."));
    };
    img.src = objectUrl;
  });
}

/**
 * Optimizes oversized or non-standard mobile/desktop photos on the client so
 * camera photos (>4.5 MB) upload reliably without hitting serverless body limits.
 */
async function prepareImageForUpload(file: File): Promise<File> {
  const normalizedType =
    file.type.toLowerCase() === "image/jpg" ? "image/jpeg" : file.type.toLowerCase();

  if (
    DIRECT_UPLOAD_MIME_TYPES.has(normalizedType) &&
    file.size > 0 &&
    file.size <= TARGET_MAX_UPLOAD_BYTES
  ) {
    return file;
  }

  const decoded = await loadBitmapOrImage(file);
  try {
    const maxSide = Math.max(decoded.width, decoded.height, 1);
    const scale = maxSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / maxSide : 1;
    const targetW = Math.max(1, Math.round(decoded.width * scale));
    const targetH = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas image processing is unavailable in this browser.");
    }
    decoded.draw(ctx, targetW, targetH);

    // Prefer WebP when supported cleanly; otherwise fall back to compressed JPEG.
    let blob = await canvasToBlob(canvas, "image/webp", 0.88);
    if (!blob || blob.type !== "image/webp" || blob.size > TARGET_MAX_UPLOAD_BYTES) {
      blob = await canvasToBlob(canvas, "image/jpeg", 0.88);
    }
    if (blob && blob.size > TARGET_MAX_UPLOAD_BYTES) {
      blob = await canvasToBlob(canvas, "image/jpeg", 0.72);
    }

    if (!blob || blob.size <= 0) {
      throw new Error("Unable to process selected image.");
    }

    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "") || "upload";
    return new File([blob], `${baseName}.${ext}`, { type: blob.type });
  } finally {
    decoded.cleanup();
  }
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
  const [uploadedNotice, setUploadedNotice] = useState(false);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const rawFile = event.target.files?.[0];
    event.target.value = "";
    if (!rawFile) return;

    setUploading(true);
    setError(null);
    setUploadedNotice(false);

    try {
      const preparedFile = await prepareImageForUpload(rawFile);
      if (preparedFile.size > 4.2 * 1024 * 1024) {
        setError("Image is still larger than 4 MB after compression. Try a smaller photo.");
        return;
      }

      const formData = new FormData();
      formData.append("file", preparedFile);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const rawText = await response.text();
      let data: { url?: string; error?: string } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText) as { url?: string; error?: string };
        } catch {
          // Non-JSON proxy/platform error (e.g. 413 Payload Too Large)
        }
      }

      if (!response.ok || !data.url) {
        if (response.status === 413) {
          setError("Image exceeds server upload limit. Try a smaller photo.");
        } else {
          setError(data.error ?? `Upload failed (HTTP ${response.status}).`);
        }
        return;
      }

      onChange(data.url);
      setUploadedNotice(true);
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Network error while uploading image.";
      setError(
        message.includes("Unsupported") || message.includes("process")
          ? `${message} Please use a JPG, PNG, or WEBP photo.`
          : message
      );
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
            onClick={() => {
              onChange(null);
              setUploadedNotice(false);
            }}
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
          <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-[var(--accent-secondary)]/45 bg-[var(--accent-secondary)]/10 px-3 py-1.5 font-mono text-xs text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-secondary)]/20">
            <UploadCloud className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{uploading ? "Optimizing & Uploading..." : "Choose Photo"}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/*,.jpg,.jpeg,.png,.webp"
              disabled={uploading}
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
          <p className="text-[11px] text-[var(--text-muted)]">
            JPG, PNG, or WEBP (large phone photos are automatically resized before upload).
          </p>
        </div>
      </div>

      {uploadedNotice && !error && (
        <p
          role="status"
          className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--accent-primary)]"
        >
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Photo uploaded. Click Save Draft or Publish to save changes.</span>
        </p>
      )}

      {error && (
        <p role="alert" className="font-mono text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}
