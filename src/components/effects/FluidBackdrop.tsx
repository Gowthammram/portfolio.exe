"use client";

import { useEffect, useRef } from "react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";

/**
 * Renders subtle fluid ambient gradient fields and a GPU-friendly cursor-reactive spotlight.
 * Updates DOM CSS variables directly via requestAnimationFrame to avoid React re-renders.
 */
export function FluidBackdrop() {
  const { settings, shouldAnimate } = useAnimationSettings();
  const glowRef = useRef<HTMLDivElement | null>(null);

  const showGradients = settings.features.fluidGradients;
  const showCursorGlow = shouldAnimate && settings.features.cursorGlow;

  useEffect(() => {
    if (!showCursorGlow) return;
    const node = glowRef.current;
    if (!node) return;

    // Only activate pointer spotlight on fine-pointer (desktop/laptop) devices
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

    let rafId = 0;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;

    const commit = () => {
      node.style.setProperty("--cursor-x", `${targetX}px`);
      node.style.setProperty("--cursor-y", `${targetY}px`);
      node.style.opacity = "1";
      rafId = 0;
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(commit);
      }
    };

    const handleLeave = () => {
      node.style.opacity = "0";
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [showCursorGlow]);

  if (!showGradients && !showCursorGlow) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {showGradients && (
        <>
          <div
            className={`absolute -top-24 -left-24 h-[240px] w-[240px] rounded-full bg-[var(--accent-primary)]/[0.06] blur-[70px] sm:-top-36 sm:-left-32 sm:h-[420px] sm:w-[420px] sm:blur-[110px] ${
              shouldAnimate ? "fluid-orb-slow" : ""
            }`}
          />
          <div
            className={`absolute top-[18%] -right-24 h-[220px] w-[220px] rounded-full bg-[var(--accent-secondary)]/[0.06] blur-[75px] sm:-right-32 sm:h-[400px] sm:w-[400px] sm:blur-[120px] ${
              shouldAnimate ? "fluid-orb-reverse" : ""
            }`}
          />
        </>
      )}

      {showCursorGlow && (
        <div
          ref={glowRef}
          style={{
            opacity: 0,
            background:
              "radial-gradient(460px circle at var(--cursor-x, 50%) var(--cursor-y, 30%), rgba(0, 229, 255, 0.065), rgba(0, 255, 136, 0.03) 40%, transparent 72%)",
          }}
          className="absolute inset-0 transition-opacity duration-500"
        />
      )}
    </div>
  );
}
