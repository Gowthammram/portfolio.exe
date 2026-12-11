export type PortraitPhase = "initializing" | "streaming" | "assembling" | "locked" | "reduced";

export interface MatrixPortraitConfig {
  /** Optional photo URL (uploaded via Admin / Supabase Storage in M6–M8). Null uses placeholder silhouette. */
  imageUrl?: string | null;
  /** Alt/title description shown in accessibility metadata. */
  alt?: string;
  /** Optional className for container sizing. */
  className?: string;
}

export interface SampledCell {
  /** Target X in CSS pixels inside canvas. */
  x: number;
  /** Target Y in CSS pixels inside canvas. */
  y: number;
  /** Normalized brightness (0..1). */
  luminance: number;
  /** Edge emphasis (0..1) used to sharpen facial/structural contours. */
  edge: number;
  /** Glyph character chosen for this brightness level. */
  char: string;
  /** Whether to tint toward secondary cyan accent. */
  useSecondaryAccent: boolean;
}

export interface PortraitParticle extends SampledCell {
  /** Current animated X position. */
  cx: number;
  /** Current animated Y position. */
  cy: number;
  /** Current velocity X for pointer interaction spring physics. */
  vx: number;
  /** Current velocity Y for pointer interaction spring physics. */
  vy: number;
  /** Staggered assembly delay (0..1) across the transition window. */
  delay: number;
  /** Per-particle phase offset for subtle living pixel shimmer. */
  shimmerOffset: number;
  /** Active display glyph (mutates during streaming/assembly). */
  displayChar: string;
}
