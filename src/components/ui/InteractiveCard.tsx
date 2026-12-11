"use client";

import { useRef, type ReactNode } from "react";
import { motion } from "motion/react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
  accent?: "green" | "cyan";
}

/**
 * Animated glassmorphic card with cursor-reactive sheen and subtle lift on hover.
 * Respects reduced-motion and animation settings.
 */
export function InteractiveCard({
  children,
  className = "",
  accent = "cyan",
}: InteractiveCardProps) {
  const { shouldAnimate, settings } = useAnimationSettings();
  const cardRef = useRef<HTMLDivElement | null>(null);

  const borderClass =
    accent === "green"
      ? "border-[var(--border-matrix)] hover:border-[var(--accent-primary)]/55"
      : "border-[var(--border-cyan)] hover:border-[var(--accent-secondary)]/55";

  const glowColor =
    accent === "green"
      ? "rgba(0, 255, 136, 0.1)"
      : "rgba(0, 229, 255, 0.1)";

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!shouldAnimate || e.pointerType !== "mouse") return;
    const node = cardRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty("--card-mx", `${e.clientX - rect.left}px`);
    node.style.setProperty("--card-my", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      whileHover={
        shouldAnimate
          ? { y: -4 * settings.intensity, transition: { duration: 0.22 } }
          : undefined
      }
      className={`glass-surface group relative overflow-hidden rounded-2xl transition-colors duration-200 ${borderClass} ${className}`}
    >
      {shouldAnimate && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(320px circle at var(--card-mx, 50%) var(--card-my, 50%), ${glowColor}, transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
