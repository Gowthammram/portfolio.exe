"use client";

import { useState } from "react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { SkillVisualizer } from "@/components/sections/SkillVisualizer";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { SkillGroup } from "@/types/portfolio";

interface SkillsSectionProps {
  groups: SkillGroup[];
}

/** Combines the interactive capability visualizer with filterable, editable skill categories. */
export function SkillsSection({ groups }: SkillsSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categories = ["All", ...groups.map((g) => g.category)];
  const visibleGroups =
    selectedCategory === "All"
      ? groups
      : groups.filter((g) => g.category === selectedCategory);

  return (
    <section
      id="skills"
      className="section-rhythm mx-auto max-w-6xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8"
    >
      <ScrollReveal>
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-3">
            <SectionLabel index="03" label="Skills & Stack" accent="green" />
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Interactive Capability Matrix
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Programming languages, AI/ML technologies, development tools, and
              supporting technical skills — structured for live updates via CMS.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter skill categories"
            className="flex flex-wrap gap-1.5"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-colors ${
                    active
                      ? "border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                      : "border-white/10 bg-white/[0.025] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </ScrollReveal>

      <ScrollReveal delay={0.06} className="mt-8">
        <SkillVisualizer />
      </ScrollReveal>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {visibleGroups.map((group, index) => (
          <ScrollReveal key={group.id} delay={index * 0.05}>
            <GlassPanel
              accent={index % 2 === 0 ? "green" : "cyan"}
              className="h-full p-6"
            >
              <div className="space-y-2 border-b border-white/[0.07] pb-4">
                <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  {group.category}
                </h3>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
                  {group.summary}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-xs text-[var(--text-primary)]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </GlassPanel>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
