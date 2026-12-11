"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";

gsap.registerPlugin(ScrollTrigger);

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

/**
 * GSAP ScrollTrigger wrapper for smooth, once-only section and card reveals.
 * Immediately displays content without animation when prefers-reduced-motion is active.
 */
export function ScrollReveal({
  children,
  className = "",
  delay = 0,
  yOffset = 26,
}: ScrollRevealProps) {
  const { settings, shouldAnimate } = useAnimationSettings();
  const rootRef = useRef<HTMLDivElement | null>(null);

  const active = shouldAnimate && settings.features.scrollReveals;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !active) return;

    const duration = Math.max(0.35, 0.72 / settings.speed);
    const distance = yOffset * settings.intensity;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: distance },
        {
          opacity: 1,
          y: 0,
          duration,
          delay,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, [active, delay, settings.intensity, settings.speed, yOffset]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
