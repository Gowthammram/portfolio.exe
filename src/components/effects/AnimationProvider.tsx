"use client";

import {
  createContext,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { DEFAULT_ANIMATION_SETTINGS } from "@/lib/motion/config";
import type { AnimationSettings } from "@/types/motion";

interface AnimationContextValue {
  settings: AnimationSettings;
  prefersReducedMotion: boolean;
  /** True only when both user settings and OS reduced-motion preference allow motion. */
  shouldAnimate: boolean;
}

const AnimationContext = createContext<AnimationContextValue>({
  settings: DEFAULT_ANIMATION_SETTINGS,
  prefersReducedMotion: false,
  shouldAnimate: true,
});

interface AnimationProviderProps {
  children: ReactNode;
  initialSettings?: Partial<AnimationSettings>;
}

/**
 * Provides global motion preferences, Admin-configurable animation parameters,
 * and MotionConfig reduced-motion enforcement across the application.
 */
export function AnimationProvider({
  children,
  initialSettings,
}: AnimationProviderProps) {
  const prefersReducedMotion = usePrefersReducedMotion();

  const value = useMemo<AnimationContextValue>(() => {
    const merged: AnimationSettings = {
      ...DEFAULT_ANIMATION_SETTINGS,
      ...initialSettings,
      features: {
        ...DEFAULT_ANIMATION_SETTINGS.features,
        ...initialSettings?.features,
      },
    };
    return {
      settings: merged,
      prefersReducedMotion,
      shouldAnimate: merged.enabled && !prefersReducedMotion,
    };
  }, [initialSettings, prefersReducedMotion]);

  return (
    <AnimationContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </AnimationContext.Provider>
  );
}

export function useAnimationSettings(): AnimationContextValue {
  return useContext(AnimationContext);
}
