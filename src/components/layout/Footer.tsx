import Link from "next/link";

/** Minimal technical footer preserving the dark Matrix/cyan identity. */
export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/[0.07] bg-[var(--bg-void)]/90">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-mono text-xs tracking-wider text-[var(--text-primary)]">
            GOWTHAM<span className="text-[var(--accent-primary)]">.EXE</span>{" "}
            <span className="text-[var(--text-muted)]">{"//"} Gowtham Gowda R</span>
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            B.E. Artificial Intelligence &amp; Machine Learning — Rajarajeswari College of Engineering (RRCE)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--text-secondary)]">
          <Link
            href="#home"
            className="transition-colors hover:text-[var(--accent-primary)]"
          >
            Top
          </Link>
          <Link
            href="#about"
            className="transition-colors hover:text-[var(--accent-primary)]"
          >
            About
          </Link>
          <Link
            href="#skills"
            className="transition-colors hover:text-[var(--accent-primary)]"
          >
            Skills
          </Link>
          <Link
            href="#projects"
            className="transition-colors hover:text-[var(--accent-primary)]"
          >
            Projects
          </Link>
          <Link
            href="#education"
            className="transition-colors hover:text-[var(--accent-primary)]"
          >
            Education
          </Link>
          <Link
            href="#contact"
            className="transition-colors hover:text-[var(--accent-secondary)]"
          >
            Contact
          </Link>
        </div>
      </div>
    </footer>
  );
}
