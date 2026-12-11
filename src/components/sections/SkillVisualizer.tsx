"use client";

import { useState } from "react";
import { Brain, Code2, Cpu, Wrench } from "lucide-react";
import { motion } from "motion/react";
import { useAnimationSettings } from "@/components/effects/AnimationProvider";
import { GlassPanel } from "@/components/ui/GlassPanel";

interface SkillDomainNode {
  id: string;
  label: string;
  shortLabel: string;
  summary: string;
  items: string[];
  accent: "green" | "cyan";
  icon: typeof Brain;
}

const SKILL_DOMAINS: SkillDomainNode[] = [
  {
    id: "ai-ml",
    label: "Artificial Intelligence & ML",
    shortLabel: "AI / ML",
    summary:
      "Core B.E. track at RRCE — exploring supervised learning, data pipelines, and applied problem solving.",
    items: ["Machine Learning Foundations", "Python Data Workflows", "Model Evaluation"],
    accent: "green",
    icon: Brain,
  },
  {
    id: "languages",
    label: "Programming Languages",
    shortLabel: "Languages",
    summary:
      "Building strong programming fundamentals across scripting, web application logic, and typed interfaces.",
    items: ["Python", "TypeScript", "JavaScript", "SQL"],
    accent: "cyan",
    icon: Code2,
  },
  {
    id: "software",
    label: "Software & Web Engineering",
    shortLabel: "Software",
    summary:
      "Designing responsive interfaces, modular components, and maintainable full-stack architectures.",
    items: ["Next.js", "React", "Tailwind CSS", "HTML5 Canvas"],
    accent: "green",
    icon: Cpu,
  },
  {
    id: "tools",
    label: "Developer Tools",
    shortLabel: "Tools",
    summary:
      "Everyday engineering workflow tools for version control, debugging, and shipping software cleanly.",
    items: ["Git & GitHub", "VS Code", "REST APIs", "PostgreSQL"],
    accent: "cyan",
    icon: Wrench,
  },
];

/**
 * Interactive skill domain visualizer allowing visitors to click or focus
 * nodes to inspect connected technologies and learning tracks.
 */
export function SkillVisualizer() {
  const [activeId, setActiveId] = useState<string>(SKILL_DOMAINS[0].id);
  const { shouldAnimate } = useAnimationSettings();

  const activeNode =
    SKILL_DOMAINS.find((d) => d.id === activeId) ?? SKILL_DOMAINS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Interactive Node Selector Matrix */}
      <GlassPanel accent="green" className="p-5 sm:p-6 lg:col-span-5">
        <div className="mb-4 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
          <span>SKILL_GRAPH // SELECT NODE</span>
          <span className="text-[var(--accent-primary)]">4 DOMAINS</span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {SKILL_DOMAINS.map((node) => {
            const Icon = node.icon;
            const isSelected = node.id === activeNode.id;
            const activeColors =
              node.accent === "green"
                ? "border-[var(--accent-primary)]/70 bg-[var(--accent-primary)]/12 text-[var(--accent-primary)] shadow-[0_0_24px_rgba(0,255,136,0.14)]"
                : "border-[var(--accent-secondary)]/70 bg-[var(--accent-secondary)]/12 text-[var(--accent-secondary)] shadow-[0_0_24px_rgba(0,229,255,0.14)]";

            return (
              <motion.button
                key={node.id}
                type="button"
                onClick={() => setActiveId(node.id)}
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
                  {node.shortLabel}
                </span>
              </motion.button>
            );
          })}
        </div>
      </GlassPanel>

      {/* Active Node Inspection Readout */}
      <GlassPanel
        accent={activeNode.accent}
        cornerMarks
        className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7"
      >
        <motion.div
          key={activeNode.id}
          initial={shouldAnimate ? { opacity: 0, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-4">
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
              {activeNode.label}
            </h3>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-[var(--accent-secondary)]">
              NODE // ACTIVE
            </span>
          </div>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {activeNode.summary}
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {activeNode.items.map((skill, idx) => (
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

        <p className="mt-6 border-t border-white/[0.06] pt-4 font-mono text-[11px] text-[var(--text-muted)]">
          Interactive preview — full editable skill records connect in Milestones 5–8.
        </p>
      </GlassPanel>
    </div>
  );
}
