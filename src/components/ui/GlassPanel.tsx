import type { ReactNode } from "react";

interface GlassPanelProps {
  children: ReactNode;
  className?: string;
  accent?: "none" | "green" | "cyan";
  cornerMarks?: boolean;
}

const accentBorderMap: Record<NonNullable<GlassPanelProps["accent"]>, string> = {
  none: "",
  green: "border-white/12 hover:border-[var(--accent-primary)]/35",
  cyan: "border-white/12 hover:border-[var(--accent-secondary)]/35",
};

/** Reusable glassmorphic panel with subtle border tint. */
export function GlassPanel({
  children,
  className = "",
  accent = "none",
  cornerMarks = false,
}: GlassPanelProps) {
  return (
    <div
      className={`glass-surface relative rounded-2xl transition-colors ${accentBorderMap[accent]} ${className}`}
    >
      {cornerMarks && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 h-2 w-2 border-t border-l border-white/20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 right-2.5 h-2 w-2 border-t border-r border-white/20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 left-2.5 h-2 w-2 border-b border-l border-white/20"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 h-2 w-2 border-b border-r border-white/20"
          />
        </>
      )}
      {children}
    </div>
  );
}
