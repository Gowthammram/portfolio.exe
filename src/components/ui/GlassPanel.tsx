import type { ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  accent?: "none" | "green" | "cyan";
  cornerMarks?: boolean;
}

const accentBorderMap: Record<NonNullable<GlassPanelProps["accent"]>, string> = {
  none: "",
  green: "border-[var(--border-matrix)] shadow-[0_0_32px_rgba(0,255,136,0.06)]",
  cyan: "border-[var(--border-cyan)] shadow-[0_0_32px_rgba(0,229,255,0.06)]",
};

/** Reusable glassmorphic panel with optional subtle Matrix/Cyan edge tint and HUD corner ticks. */
export function GlassPanel({
  children,
  className = "",
  accent = "none",
  cornerMarks = false,
}: GlassPanelProps) {
  return (
    <div
      className={`glass-surface relative rounded-2xl ${accentBorderMap[accent]} ${className}`}
    >
      {cornerMarks && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[var(--accent-primary)]/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 h-2.5 w-2.5 border-t border-r border-[var(--accent-secondary)]/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 h-2.5 w-2.5 border-b border-l border-[var(--accent-secondary)]/50"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[var(--accent-primary)]/50"
          />
        </>
      )}
      {children}
    </div>
  );
}
