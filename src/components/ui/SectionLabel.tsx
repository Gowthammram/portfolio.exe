interface SectionLabelProps {
  index: string;
  label: string;
  accent?: "green" | "cyan";
}

/** Monospace technical label used to introduce each section consistently. */
export function SectionLabel({
  index,
  label,
  accent = "green",
}: SectionLabelProps) {
  const dotColor =
    accent === "green"
      ? "bg-[var(--accent-primary)] shadow-[0_0_10px_var(--accent-primary)]"
      : "bg-[var(--accent-secondary)] shadow-[0_0_10px_var(--accent-secondary)]";

  return (
    <div className="inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs tracking-wider text-[var(--text-secondary)] uppercase">
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />
      <span>
        {"// "}
        {index}. {label}
      </span>
    </div>
  );
}
