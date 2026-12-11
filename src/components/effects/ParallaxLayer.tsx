"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";

gsap.registerPlugin(ScrollTrigger);

interface ParallaxLayerProps {
  children: ReactNode;
  className?: string;
  /** Subtle vertical shift in pixels over scroll distance (desktop only). */
  offsetY?: number;
}

/** Subtle GSAP-driven vertical parallax wrapper disabled on mobile & reduced-motion. */
export function ParallaxLayer({
  children,
  className = "",
  offsetY = -24,
}: ParallaxLayerProps) {
  const { settings, shouldAnimate } = useAnimationSettings();
  const targetRef = useRef<HTMLDivElement | null>(null);

  const active = shouldAnimate && settings.features.parallax;

  useEffect(() => {
    const el = targetRef.current;
    if (!el || !active) return;

    // Skip parallax on small touchscreens to preserve native mobile scroll feel
    if (window.innerWidth < 768) return;

    const shift = offsetY * settings.intensity;
    const ctx = gsap.context(() => {
      gsap.to(el, {
        y: shift,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.6,
        },
      });
    }, el);

    return () => ctx.revert();
  }, [active, offsetY, settings.intensity]);

  return (
    <div ref={targetRef} className={className}>
      {children}
    </div>
  );
}
