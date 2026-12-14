interface SectionLabelProps {
  index: string;
  label: string;
  accent?: "green" | "cyan";
}

/** Monospace section eyebrow used to introduce each portfolio section. */
export function SectionLabel({
  index,
  label,
  accent = "green",
}: SectionLabelProps) {
  const accentColor =
    accent === "green"
      ? "text-[var(--accent-primary)]"
      : "text-[var(--accent-secondary)]";

  return (
    <p className="font-mono text-xs tracking-widest text-[var(--text-muted)] uppercase">
      <span className={accentColor}>{index}</span>
      <span className="mx-2 text-white/20">/</span>
      <span>{label}</span>
    </p>
  );
}
