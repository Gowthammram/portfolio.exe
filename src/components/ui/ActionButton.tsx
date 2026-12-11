import Link from "next/link";
import type { ReactNode } from "react";

interface ActionButtonProps {
  children: ReactNode;
  href?: string;
  variant?: "primary" | "secondary";
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaLabel?: string;
}

const variantClasses: Record<
  NonNullable<ActionButtonProps["variant"]>,
  string
> = {
  primary:
    "border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] shadow-[0_0_24px_rgba(0,255,136,0.12)] hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20 hover:shadow-[0_0_32px_rgba(0,255,136,0.24)]",
  secondary:
    "border border-white/15 bg-white/[0.04] text-[var(--text-primary)] hover:border-[var(--accent-secondary)]/60 hover:bg-[var(--accent-secondary)]/10 hover:text-[var(--accent-secondary)] hover:shadow-[0_0_24px_rgba(0,229,255,0.14)]",
};

/** Interactive CTA button/link with Matrix green primary and electric cyan secondary variants. */
export function ActionButton({
  children,
  href,
  variant = "primary",
  className = "",
  onClick,
  type = "button",
  disabled = false,
  ariaLabel,
}: ActionButtonProps) {
  const baseClass =
    "inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-mono text-sm font-medium tracking-wide transition-all duration-200 active:scale-[0.98]";
  const combined = `${baseClass} ${variantClasses[variant]} ${className}`;

  if (href) {
    return (
      <Link href={href} className={combined} aria-label={ariaLabel}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={combined}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
