"use client";

import { useState } from "react";
import { Brain, Code2, Cpu, Wrench } from "lucide-react";
import { motion } from "motion/react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";
import { GlassPanel } from "@/components/ui/GlassPanel";
import type { SkillGroup } from "@/types/portfolio";

interface SkillVisualizerProps {
  groups: SkillGroup[];
}

const iconForCategory = (category: SkillGroup["category"]) => {
  switch (category) {
    case "AI & ML Technologies":
      return Brain;
    case "Programming Languages":
      return Code2;
    case "Development Tools":
      return Wrench;
    default:
      return Cpu;
  }
};

const shortLabelForCategory = (category: SkillGroup["category"]) => {
  switch (category) {
    case "AI & ML Technologies":
      return "AI & ML";
    case "Programming Languages":
      return "Languages";
    case "Development Tools":
      return "Dev Tools";
    default:
      return "Core Tech";
  }
};

/**
 * Interactive skill domain selector displaying live skills from the active portfolio data.
 */
export function SkillVisualizer({ groups }: SkillVisualizerProps) {
  const [activeId, setActiveId] = useState<string>(groups[0]?.id ?? "");
  const { shouldAnimate } = useAnimationSettings();

  if (groups.length === 0) {
    return null;
  }

  const activeGroup = groups.find((g) => g.id === activeId) ?? groups[0];
  const activeIndex = groups.findIndex((g) => g.id === activeGroup.id);
  const accent = activeIndex % 2 === 0 ? "green" : "cyan";

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <GlassPanel accent="green" className="p-5 sm:p-6 lg:col-span-5">
        <div className="mb-4 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
          <span>Skill Domains</span>
          <span className="text-[var(--accent-primary)]">
            {groups.length} Categories
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {groups.map((group, idx) => {
            const Icon = iconForCategory(group.category);
            const isSelected = group.id === activeGroup.id;
            const nodeAccent = idx % 2 === 0 ? "green" : "cyan";
            const activeColors =
              nodeAccent === "green"
                ? "border-[var(--accent-primary)]/70 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)]"
                : "border-[var(--accent-secondary)]/70 bg-[var(--accent-secondary)]/12 text-[var(--accent-secondary)]";

            return (
              <motion.button
                key={group.id}
                type="button"
                onClick={() => setActiveId(group.id)}
                whileHover={shouldAnimate ? { scale: 1.02 } : undefined}
                whileTap={shouldAnimate ? { scale: 0.98 } : undefined}
                aria-pressed={isSelected}
                className={`relative flex flex-col items-start gap-2.5 rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? activeColors
                    : "border-white/10 bg-white/[0.025] text-[var(--text-secondary)] hover:border-white/25 hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold tracking-wide">
                  {shortLabelForCategory(group.category)}
                </span>
              </motion.button>
            );
          })}
        </div>
      </GlassPanel>

      <GlassPanel
        accent={accent}
        className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7"
      >
        <motion.div
          key={activeGroup.id}
          initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
              {activeGroup.category}
            </h3>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[var(--accent-secondary)]">
              {activeGroup.skills.length} Skills
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {activeGroup.summary}
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {activeGroup.skills.map((skill, idx) => (
              <motion.span
                key={skill}
                initial={shouldAnimate ? { opacity: 0, scale: 0.94 } : false}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22, delay: shouldAnimate ? idx * 0.04 : 0 }}
                className="rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-1.5 font-mono text-xs text-[var(--text-primary)]"
              >
                {skill}
              </motion.span>
            ))}
          </div>
        </motion.div>
      </GlassPanel>
    </div>
  );
}
