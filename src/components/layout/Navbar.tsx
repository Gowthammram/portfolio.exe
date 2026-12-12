"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Menu, Terminal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";
import { DEFAULT_PORTFOLIO_CONTENT } from "@/lib/content/defaults";
import type { SectionConfig } from "@/types/portfolio";

interface NavbarProps {
  sections?: SectionConfig[];
  navStyle?: "glass" | "solid" | "minimal";
}

const navStyleClasses: Record<NonNullable<NavbarProps["navStyle"]>, string> = {
  glass: "border-b border-white/[0.07] bg-[var(--bg-void)]/80 backdrop-blur-xl",
  solid: "border-b border-white/15 bg-[#070a0d]",
  minimal: "border-b border-transparent bg-transparent backdrop-blur-sm",
};

/** Glassmorphic top navigation bar with animated active-section indicator and mobile drawer. */
export function Navbar({
  sections = DEFAULT_PORTFOLIO_CONTENT.sections,
  navStyle = "glass",
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("home");
  const { shouldAnimate } = useAnimationSettings();

  const navItems = useMemo(
    () =>
      [...sections]
        .filter((s) => s.visible)
        .sort((a, b) => a.order - b.order)
        .map((s) => ({ id: s.id, label: s.label, href: `#${s.id}` })),
    [sections]
  );

  useEffect(() => {
    const targets = navItems
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.05 }
    );

    targets.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [navItems]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [mobileOpen]);

  return (
    <header className={`sticky top-0 z-50 w-full ${navStyleClasses[navStyle]}`}>
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="#home"
          className="group inline-flex shrink-0 items-center gap-2.5 font-mono text-sm font-semibold tracking-wider text-[var(--text-primary)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] transition-colors group-hover:border-[var(--accent-primary)]/70">
            <Terminal className="h-4 w-4" aria-hidden="true" />
          </span>
          <span>
            GOWTHAM<span className="text-[var(--accent-primary)]">.EXE</span>
          </span>
        </Link>

        {/* Desktop links with animated active pill */}
        <div className="hidden items-center gap-0.5 lg:flex">
          {navItems.map((item) => {
            const isActive = activeId === item.id;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setActiveId(item.id)}
                className={`relative rounded-lg px-2.5 py-1.5 font-mono text-[11px] tracking-wider uppercase transition-colors ${
                  isActive
                    ? "text-[var(--accent-primary)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={shouldAnimate ? "nav-active-pill" : undefined}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg border border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/[0.08]"
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </div>

        {/* Status badge + mobile/tablet toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-[var(--accent-primary)]/25 bg-[var(--accent-primary)]/[0.06] px-3 py-1 font-mono text-[11px] text-[var(--accent-primary)] sm:inline-flex">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[var(--accent-primary)] shadow-[0_0_8px_var(--accent-primary)]"
            />
            <span>SYS // ONLINE</span>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/50 lg:hidden"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {/* Animated mobile & tablet navigation drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-menu"
            initial={shouldAnimate ? { opacity: 0, height: 0 } : false}
            animate={{ opacity: 1, height: "auto" }}
            exit={shouldAnimate ? { opacity: 0, height: 0 } : undefined}
            transition={{ duration: 0.22 }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-white/[0.07] bg-[var(--bg-charcoal)]/95 backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-1.5 px-4 py-4 sm:grid-cols-4">
              {navItems.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      setActiveId(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex min-h-[44px] items-center rounded-lg px-3.5 py-2.5 font-mono text-xs tracking-wider uppercase transition-colors ${
                      isActive
                        ? "bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-white/[0.05] hover:text-[var(--accent-primary)]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
