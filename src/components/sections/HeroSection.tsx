"use client";

import { ArrowRight, Mail } from "lucide-react";
import { motion } from "motion/react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";
import { ParallaxLayer } from "@/components/effects/ParallaxLayer";
import { MatrixPortrait } from "@/components/matrix/MatrixPortrait";
import { ActionButton } from "@/components/ui/ActionButton";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { DEFAULT_PORTFOLIO_CONTENT } from "@/lib/content/defaults";
import type { ProfileData } from "@/types/portfolio";

interface HeroSectionProps {
  profile?: ProfileData;
}

/** Primary hero section introducing Gowtham Gowda R with floating elements, parallax, and Matrix portrait. */
export function HeroSection({
  profile = DEFAULT_PORTFOLIO_CONTENT.profile,
}: HeroSectionProps) {
  const { settings, shouldAnimate } = useAnimationSettings();
  const floatEnabled = shouldAnimate && settings.features.floatingElements;
  const nameParts = profile.fullName.split(" ");
  const firstName = nameParts[0] ?? profile.fullName;
  const restName = nameParts.slice(1).join(" ");

  return (
    <section
      id="home"
      className="relative overflow-hidden border-b border-white/[0.06] pt-8 pb-12 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28"
    >
      <div
        aria-hidden="true"
        style={{ opacity: "var(--grid-opacity, 0.6)" }}
        className="matrix-grid-surface pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="ambient-radial pointer-events-none absolute inset-0"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 sm:gap-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Identity & Introduction */}
        <div className="min-w-0 space-y-6 sm:space-y-7 lg:col-span-7">
          <SectionLabel index="01" label="System Identity" accent="green" />

          <div className="space-y-4">
            <p className="font-mono text-xs tracking-widest text-[var(--accent-secondary)] uppercase sm:text-sm">
              {profile.headline}
            </p>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
              {firstName}{" "}
              {restName && (
                <span className="bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] bg-clip-text text-transparent">
                  {restName}
                </span>
              )}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {profile.shortIntro}
            </p>
          </div>

          {/* Focus areas */}
          <div className="flex flex-wrap gap-2">
            {profile.focusDomains.map((domain) => (
              <span
                key={domain}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-[var(--text-secondary)]"
              >
                {domain}
              </span>
            ))}
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
            <ActionButton href="#projects" variant="primary" className="w-full sm:w-auto">
              <span>Explore Projects</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ActionButton>
            <ActionButton href="#contact" variant="secondary" className="w-full sm:w-auto">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <span>Contact</span>
            </ActionButton>
          </div>

          {/* Compact Telemetry Strip */}
          <div className="grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-6 sm:grid-cols-3">
            <div>
              <p className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                Degree Track
              </p>
              <p className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                B.E. AI &amp; ML
              </p>
            </div>
            <div>
              <p className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                Institution
              </p>
              <p className="mt-1 font-mono text-xs text-[var(--text-primary)]">
                RRCE
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                Interface
              </p>
              <p className="mt-1 font-mono text-xs text-[var(--accent-primary)]">
                GOWTHAM.EXE
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Matrix Portrait Engine with Subtle Parallax & Floating Badge */}
        <div className="relative min-w-0 lg:col-span-5">
          <ParallaxLayer offsetY={-18}>
            <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[420px] lg:max-w-none">
              <motion.div
                animate={
                  floatEnabled
                    ? { y: [0, -6 * settings.intensity, 0] }
                    : undefined
                }
                transition={
                  floatEnabled
                    ? {
                        duration: 4.8 / settings.speed,
                        repeat: Number.POSITIVE_INFINITY,
                        ease: "easeInOut",
                      }
                    : undefined
                }
                className="pointer-events-none absolute -top-3 right-5 z-20 hidden rounded-full border border-[var(--accent-secondary)]/35 bg-[var(--bg-charcoal)]/90 px-3 py-1 font-mono text-[10px] tracking-wider text-[var(--accent-secondary)] shadow-[0_0_20px_rgba(0,229,255,0.16)] backdrop-blur-md sm:inline-flex"
              >
                NEURAL_CANVAS // 60FPS
              </motion.div>

              <GlassPanel
                accent="green"
                cornerMarks
                className="overflow-hidden p-4 sm:p-5"
              >
                <MatrixPortrait
                  imageUrl={profile.portraitImageUrl}
                  alt={`Matrix digital character portrait of ${profile.fullName}`}
                />
              </GlassPanel>
            </div>
          </ParallaxLayer>
        </div>
      </div>
    </section>
  );
}
