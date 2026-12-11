export type ParticleDensity = "low" | "medium" | "high";

export interface AnimationFeatures {
  scrollReveals: boolean;
  particles: boolean;
  cursorGlow: boolean;
  floatingElements: boolean;
  parallax: boolean;
  fluidGradients: boolean;
}

export interface AnimationSettings {
  /** Global master switch (still automatically disabled if OS prefers-reduced-motion is true). */
  enabled: boolean;
  /** Motion amplitude multiplier (0.25 to 1.5). */
  intensity: number;
  /** Speed multiplier (0.5 to 2.0). */
  speed: number;
  /** Adaptive background particle density preset. */
  particleDensity: ParticleDensity;
  /** Granular per-effect toggles (configurable in Mode B Admin Settings in M8). */
  features: AnimationFeatures;
}
