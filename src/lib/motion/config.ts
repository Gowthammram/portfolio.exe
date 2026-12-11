import type { AnimationSettings } from "@/types/motion";

export const DEFAULT_ANIMATION_SETTINGS: AnimationSettings = {
  enabled: true,
  intensity: 1,
  speed: 1,
  particleDensity: "medium",
  features: {
    scrollReveals: true,
    particles: true,
    cursorGlow: true,
    floatingElements: true,
    parallax: true,
    fluidGradients: true,
  },
};

export function getParticleCount(
  density: AnimationSettings["particleDensity"],
  isMobile: boolean
): number {
  const table = {
    low: isMobile ? 14 : 24,
    medium: isMobile ? 22 : 44,
    high: isMobile ? 30 : 68,
  } as const;
  return table[density];
}
