"use client";

import { RotateCcw, Sliders } from "lucide-react";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { GlassPanel } from "@/components/ui/GlassPanel";
import type { ThemeSettings } from "@/lib/content/theme";
import type { AnimationSettings, ParticleDensity } from "@/types/motion";
import type { PortfolioContent } from "@/types/portfolio";

interface AdvancedSettingsPanelProps {
  content: PortfolioContent;
  theme: ThemeSettings;
  animation: AnimationSettings;
  onUpdateTheme: (updater: (prev: ThemeSettings) => ThemeSettings) => void;
  onUpdateAnimation: (
    updater: (prev: AnimationSettings) => AnimationSettings
  ) => void;
  onRequestReset: () => void;
}

const COLOR_PRESETS = [
  { name: "Matrix Emerald", primary: "#00ff88", secondary: "#00e5ff" },
  { name: "Cyber Mint", primary: "#10b981", secondary: "#38bdf8" },
  { name: "Neon Lime", primary: "#84cc16", secondary: "#22d3ee" },
] as const;

/**
 * Mode B: Advanced Settings for colors, typography, animation intensity/speed,
 * particle density, background effects, spacing, nav appearance, and layout width.
 */
export function AdvancedSettingsPanel({
  content,
  theme,
  animation,
  onUpdateTheme,
  onUpdateAnimation,
  onRequestReset,
}: AdvancedSettingsPanelProps) {
  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <div className="min-w-0 space-y-5 xl:col-span-5">
        <GlassPanel accent="cyan" className="space-y-6 p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[var(--accent-secondary)]" aria-hidden="true" />
              <h2 className="font-display text-lg font-semibold">
                Mode B // Theme &amp; Engine Controls
              </h2>
            </div>
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:border-rose-400/50 hover:text-rose-200"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          {/* Colors */}
          <div className="space-y-3">
            <p className="font-mono text-xs text-[var(--accent-primary)] uppercase">
              Colors &amp; Accents
            </p>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs">
                <span>Primary</span>
                <input
                  type="color"
                  value={theme.primaryColor}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      primaryColor: e.target.value,
                    }))
                  }
                  className="h-6 w-8 cursor-pointer rounded bg-transparent"
                />
              </label>
              <label className="flex items-center justify-between rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-mono text-xs">
                <span>Secondary</span>
                <input
                  type="color"
                  value={theme.secondaryColor}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      secondaryColor: e.target.value,
                    }))
                  }
                  className="h-6 w-8 cursor-pointer rounded bg-transparent"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      primaryColor: preset.primary,
                      secondaryColor: preset.secondary,
                    }))
                  }
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Typography, Navigation & Layout */}
          <div className="space-y-3 border-t border-white/[0.08] pt-4">
            <p className="font-mono text-xs text-[var(--accent-secondary)] uppercase">
              Typography, Layout &amp; Navigation
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">
                  Heading Typography
                </label>
                <select
                  value={theme.fontPreset}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      fontPreset: e.target.value as ThemeSettings["fontPreset"],
                    }))
                  }
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <option value="space-grotesk">Space Grotesk (Technical)</option>
                  <option value="inter">Inter (Clean Modern)</option>
                  <option value="jetbrains-mono">JetBrains Mono (Terminal)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">
                  Navigation Appearance
                </label>
                <select
                  value={theme.navStyle}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      navStyle: e.target.value as ThemeSettings["navStyle"],
                    }))
                  }
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <option value="glass">Glassmorphic</option>
                  <option value="solid">Solid Charcoal</option>
                  <option value="minimal">Minimal Transparent</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">
                  Section Spacing
                </label>
                <select
                  value={theme.sectionSpacing}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      sectionSpacing: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <option value="4rem">Compact (4rem)</option>
                  <option value="5.5rem">Balanced (5.5rem)</option>
                  <option value="7rem">Spacious (7rem)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">
                  Responsive Width
                </label>
                <select
                  value={theme.containerWidth}
                  onChange={(e) =>
                    onUpdateTheme((prev) => ({
                      ...prev,
                      containerWidth: e.target
                        .value as ThemeSettings["containerWidth"],
                    }))
                  }
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <option value="compact">Compact (5xl)</option>
                  <option value="standard">Standard (6xl)</option>
                  <option value="wide">Wide (7xl)</option>
                </select>
              </div>
            </div>

            <div>
              <div className="mb-1 flex justify-between font-mono text-[11px] text-[var(--text-secondary)]">
                <span>Background Grid Opacity</span>
                <span>{Math.round(theme.gridOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={theme.gridOpacity}
                onChange={(e) =>
                  onUpdateTheme((prev) => ({
                    ...prev,
                    gridOpacity: Number.parseFloat(e.target.value),
                  }))
                }
                className="w-full accent-[var(--accent-secondary)]"
              />
            </div>
          </div>

          {/* Animation & Particle Controls */}
          <div className="space-y-3 border-t border-white/[0.08] pt-4">
            <div className="flex items-center justify-between">
              <p className="font-mono text-xs text-[var(--accent-primary)] uppercase">
                Animation &amp; Particle Engine
              </p>
              <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs">
                <input
                  type="checkbox"
                  checked={animation.enabled}
                  onChange={(e) =>
                    onUpdateAnimation((prev) => ({
                      ...prev,
                      enabled: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 accent-[var(--accent-primary)]"
                />
                <span>Master Enabled</span>
              </label>
            </div>

            <div className="space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>Animation Intensity</span>
                  <span>{animation.intensity.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.25}
                  max={1.5}
                  step={0.05}
                  value={animation.intensity}
                  onChange={(e) =>
                    onUpdateAnimation((prev) => ({
                      ...prev,
                      intensity: Number.parseFloat(e.target.value),
                    }))
                  }
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between font-mono text-[11px] text-[var(--text-secondary)]">
                  <span>Animation Speed</span>
                  <span>{animation.speed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.5}
                  max={2}
                  step={0.1}
                  value={animation.speed}
                  onChange={(e) =>
                    onUpdateAnimation((prev) => ({
                      ...prev,
                      speed: Number.parseFloat(e.target.value),
                    }))
                  }
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">
                  Particle Density
                </label>
                <select
                  value={animation.particleDensity}
                  onChange={(e) =>
                    onUpdateAnimation((prev) => ({
                      ...prev,
                      particleDensity: e.target.value as ParticleDensity,
                    }))
                  }
                  className="w-full rounded-xl border border-white/12 bg-black/40 px-3 py-2 text-xs text-[var(--text-primary)]"
                >
                  <option value="low">Low (Battery Saver)</option>
                  <option value="medium">Medium (Balanced)</option>
                  <option value="high">High (Desktop Showcase)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 pt-1 sm:grid-cols-2">
              {(
                [
                  ["scrollReveals", "Scroll Reveals"],
                  ["particles", "Particle Network"],
                  ["cursorGlow", "Cursor Spotlight"],
                  ["floatingElements", "Floating Badges"],
                  ["parallax", "Parallax Depth"],
                  ["fluidGradients", "Fluid Gradients"],
                ] as const
              ).map(([key, label]) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black/25 px-3 py-2 font-mono text-[11px] text-[var(--text-secondary)]"
                >
                  <input
                    type="checkbox"
                    checked={animation.features[key]}
                    onChange={(e) =>
                      onUpdateAnimation((prev) => ({
                        ...prev,
                        features: {
                          ...prev.features,
                          [key]: e.target.checked,
                        },
                      }))
                    }
                    className="h-3.5 w-3.5 accent-[var(--accent-primary)]"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Live Theme Preview */}
      <GlassPanel accent="green" className="flex min-w-0 flex-col overflow-hidden xl:col-span-7">
        <div className="border-b border-white/[0.08] bg-black/40 px-4 py-3 font-mono text-xs text-[var(--accent-secondary)]">
          LIVE STYLE PREVIEW // Updates dynamically as you adjust settings
        </div>
        <div className="max-h-[75dvh] overflow-auto bg-[#030506] p-3 sm:max-h-[920px] sm:p-4">
          <div className="overflow-hidden rounded-xl border border-white/10">
            <PortfolioView
              content={content}
              theme={theme}
              animation={animation}
            />
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
