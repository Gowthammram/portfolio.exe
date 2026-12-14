import type { SampledCell } from "@/types/matrix";

/** Characters ordered from sparse/dark to dense/bright for portrait reconstruction. */
const DENSITY_GLYPHS = " .,:;i1tfLCG08@#MW";

/** Matrix stream glyphs used during the rain and morphing stages. */
export const STREAM_GLYPHS =
  "01AIML{}[]<>/*+-=:;.#$@ｦｱｳｴｵｶｷｹｺｻｼｽｾｿﾀﾂﾃﾅﾆﾇﾈﾊﾋﾎﾏﾐﾑﾒﾓﾔﾕﾗﾘﾜ";

export function pickRandomStreamGlyph(): string {
  return STREAM_GLYPHS[Math.floor(Math.random() * STREAM_GLYPHS.length)] ?? "0";
}

function glyphForLuminance(luminance: number): string {
  const clamped = Math.max(0, Math.min(1, luminance));
  const index = Math.min(
    DENSITY_GLYPHS.length - 1,
    Math.floor(clamped * (DENSITY_GLYPHS.length - 1))
  );
  return DENSITY_GLYPHS[index] ?? "0";
}

function loadImageAttempt(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load portrait image: ${src}`));
    img.src = src;
  });
}

function withCorsCacheBuster(src: string): string | null {
  if (!/^https?:\/\//i.test(src)) return null;
  try {
    const url = new URL(src);
    url.searchParams.set("_cors", "1");
    return url.toString();
  } catch {
    return null;
  }
}

/**
 * Loads an image with CORS enabled for pixel sampling, retrying once with a
 * cache-busting query param in case an earlier <img> cached a non-CORS response.
 */
async function loadImage(src: string): Promise<HTMLImageElement> {
  try {
    return await loadImageAttempt(src);
  } catch {
    const busted = withCorsCacheBuster(src);
    if (busted) {
      return await loadImageAttempt(busted);
    }
    throw new Error(`Failed to load portrait image: ${src}`);
  }
}

/**
 * Draws a neutral, non-invented geometric placeholder silhouette onto an offscreen canvas.
 * Used only until Gowtham uploads an actual photograph via the Admin Dashboard.
 */
function drawPlaceholderSilhouette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);

  const cx = width * 0.5;
  const cy = height * 0.44;
  const minDim = Math.min(width, height);

  // Subtle concentric telemetry rings
  const ringRadii = [minDim * 0.41, minDim * 0.34, minDim * 0.27];
  ringRadii.forEach((radius, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 1 ? "rgba(180, 180, 180, 0.32)" : "rgba(140, 140, 140, 0.18)";
    ctx.lineWidth = idx === 0 ? 1.5 : 1;
    ctx.stroke();
  });

  // Neutral geometric bust/avatar silhouette (explicitly abstract, not a fabricated face)
  const headRadius = minDim * 0.145;
  const headGrad = ctx.createRadialGradient(
    cx,
    cy - minDim * 0.04,
    headRadius * 0.1,
    cx,
    cy,
    headRadius * 1.15
  );
  headGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
  headGrad.addColorStop(0.65, "rgba(205, 205, 205, 0.72)");
  headGrad.addColorStop(1, "rgba(70, 70, 70, 0.15)");

  ctx.beginPath();
  ctx.arc(cx, cy - minDim * 0.03, headRadius, 0, Math.PI * 2);
  ctx.fillStyle = headGrad;
  ctx.fill();

  // Crisp wireframe halo around head node
  ctx.beginPath();
  ctx.arc(cx, cy - minDim * 0.03, headRadius * 1.08, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Geometric shoulders arc
  const shoulderY = cy + minDim * 0.35;
  const shoulderW = minDim * 0.31;
  const shoulderH = minDim * 0.22;
  const bodyGrad = ctx.createRadialGradient(
    cx,
    shoulderY - shoulderH * 0.55,
    minDim * 0.04,
    cx,
    shoulderY,
    shoulderW
  );
  bodyGrad.addColorStop(0, "rgba(245, 245, 245, 0.88)");
  bodyGrad.addColorStop(0.6, "rgba(170, 170, 170, 0.58)");
  bodyGrad.addColorStop(1, "rgba(40, 40, 40, 0.0)");

  ctx.beginPath();
  ctx.ellipse(cx, shoulderY, shoulderW, shoulderH, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Shoulder structural arc line
  ctx.beginPath();
  ctx.ellipse(cx, shoulderY, shoulderW, shoulderH, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle horizontal biometric scan bars inside silhouette
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  ctx.fillRect(cx - minDim * 0.24, cy - minDim * 0.03, minDim * 0.06, 1.5);
  ctx.fillRect(cx + minDim * 0.18, cy - minDim * 0.03, minDim * 0.06, 1.5);

  // Subtle bottom digital identifier bar
  ctx.fillStyle = "rgba(220, 220, 220, 0.72)";
  ctx.font = `600 ${Math.max(10, Math.round(minDim * 0.042))}px monospace`;
  ctx.textAlign = "center";
  ctx.fillText("PORTRAIT", cx, height * 0.9);
}

/**
 * Draws an uploaded photo using cover-fit framing focused slightly upper-center (portrait friendly)
 * onto an offscreen canvas for pixel sampling.
 */
function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number
): void {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, width, height);

  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const canvasRatio = width / Math.max(1, height);

  let drawW = width;
  let drawH = height;
  let offsetX = 0;
  let offsetY = 0;

  if (imgRatio > canvasRatio) {
    drawH = height;
    drawW = height * imgRatio;
    offsetX = (width - drawW) / 2;
  } else {
    drawW = width;
    drawH = width / imgRatio;
    offsetY = (height - drawH) * 0.35; // Slight upper bias keeps faces centered
  }

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

export interface SamplePortraitOptions {
  imageUrl?: string | null;
  width: number;
  height: number;
  cellSize: number;
  dpr?: number;
}

export interface SamplePortraitResult {
  cells: SampledCell[];
  usedFallbackPlaceholder: boolean;
  photoCanvas: HTMLCanvasElement | null;
}

/**
 * Samples pixels from either Gowtham's uploaded photograph or the neutral geometric placeholder,
 * extracting brightness and local edge contrast to build Matrix portrait target particles.
 */
export async function samplePortrait({
  imageUrl,
  width,
  height,
  cellSize,
  dpr = 1,
}: SamplePortraitOptions): Promise<SamplePortraitResult> {
  const safeW = Math.max(120, Math.round(width));
  const safeH = Math.max(120, Math.round(height));
  const safeDpr = Math.max(1, Math.min(2, dpr));

  const offscreen = document.createElement("canvas");
  offscreen.width = safeW;
  offscreen.height = safeH;
  const ctx = offscreen.getContext("2d", { willReadFrequently: true });

  if (!ctx) {
    return { cells: [], usedFallbackPlaceholder: true, photoCanvas: null };
  }

  let usedFallbackPlaceholder = !imageUrl;
  let photoCanvas: HTMLCanvasElement | null = null;

  if (imageUrl) {
    try {
      const img = await loadImage(imageUrl);
      drawCoverImage(ctx, img, safeW, safeH);

      // Keep a crisp high-DPI cover-fitted copy of the photograph for clear reveal
      const hiRes = document.createElement("canvas");
      hiRes.width = Math.round(safeW * safeDpr);
      hiRes.height = Math.round(safeH * safeDpr);
      const hiResCtx = hiRes.getContext("2d");
      if (hiResCtx) {
        hiResCtx.scale(safeDpr, safeDpr);
        drawCoverImage(hiResCtx, img, safeW, safeH);
        photoCanvas = hiRes;
      }
    } catch {
      usedFallbackPlaceholder = true;
      drawPlaceholderSilhouette(ctx, safeW, safeH);
    }
  } else {
    drawPlaceholderSilhouette(ctx, safeW, safeH);
  }

  const { data } = ctx.getImageData(0, 0, safeW, safeH);
  const getLum = (x: number, y: number): number => {
    const cx = Math.max(0, Math.min(safeW - 1, x));
    const cy = Math.max(0, Math.min(safeH - 1, y));
    const idx = (cy * safeW + cx) * 4;
    const r = data[idx] ?? 0;
    const g = data[idx + 1] ?? 0;
    const b = data[idx + 2] ?? 0;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  };

  const cells: SampledCell[] = [];
  const step = Math.max(6, Math.round(cellSize));

  for (let y = Math.floor(step / 2); y < safeH - step / 2; y += step) {
    for (let x = Math.floor(step / 2); x < safeW - step / 2; x += step) {
      const lum = getLum(x, y);
      const right = getLum(x + step, y);
      const down = getLum(x, y + step);
      const edge = Math.min(1, (Math.abs(lum - right) + Math.abs(lum - down)) * 2.2);

      // Boost visual contrast slightly so facial contours read crisply in green/cyan glyphs
      const boostedLum = Math.min(1, Math.pow(lum, 0.88) + edge * 0.25);

      if (boostedLum < 0.085 && edge < 0.12) {
        continue;
      }

      cells.push({
        x,
        y,
        luminance: boostedLum,
        edge,
        char: glyphForLuminance(boostedLum),
        useSecondaryAccent: edge > 0.42 || (boostedLum > 0.82 && (x + y) % 5 === 0),
      });
    }
  }

  return { cells, usedFallbackPlaceholder, photoCanvas };
}
