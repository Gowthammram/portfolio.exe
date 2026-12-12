import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/supabase/admin";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

function normalizeImageMime(rawMime: string): string {
  const lower = rawMime.trim().toLowerCase();
  if (lower === "image/jpg" || lower === "image/pjpeg") {
    return "image/jpeg";
  }
  return lower;
}

/** Sniffs image MIME type from binary magic bytes when browser omits file.type. */
function detectImageMime(bytes: Uint8Array): string | null {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

const extensionForMime = (mime: string): string => {
  switch (mime) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
};

/** Verifies binary magic bytes so spoofed Content-Type files cannot be uploaded. */
function matchesImageSignature(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;
  if (mime === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }
  if (mime === "image/webp") {
    const riff =
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46;
    const webp =
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50;
    return riff && webp;
  }
  return false;
}

export async function POST(request: Request) {
  const auth = await verifyAdminSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data upload." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const folderRaw = formData.get("folder");
  const folder = folderRaw === "portrait" ? "portrait" : "projects";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const detectedMime = detectImageMime(bytes);
  const declaredMime = normalizeImageMime(file.type);
  const effectiveMime = declaredMime || detectedMime || "";

  if (!ALLOWED_MIME_TYPES.has(effectiveMime)) {
    return NextResponse.json(
      { error: "Unsupported image format. Allowed: JPG, PNG, WEBP." },
      { status: 400 }
    );
  }

  if (!matchesImageSignature(bytes, effectiveMime)) {
    return NextResponse.json(
      { error: "File contents do not match declared image format." },
      { status: 400 }
    );
  }

  const ext = extensionForMime(effectiveMime);
  const path = `${folder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  const { error: uploadError } = await auth.supabase.storage
    .from("portfolio-media")
    .upload(path, buffer, {
      contentType: effectiveMime,
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const {
    data: { publicUrl },
  } = auth.supabase.storage.from("portfolio-media").getPublicUrl(path);

  return NextResponse.json({ ok: true, url: publicUrl });
}
