import { CheckCircle2, GraduationCap } from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { EducationItem } from "@/types/portfolio";

interface EducationSectionProps {
  items: EducationItem[];
}

/** Displays academic education details (starting with B.E. AI & ML at RRCE). */
export function EducationSection({ items }: EducationSectionProps) {
  return (
    <section
      id="education"
      className="section-rhythm mx-auto max-w-6xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8"
    >
      <ScrollReveal>
        <div className="space-y-3">
          <SectionLabel index="06" label="Education" accent="cyan" />
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Academic Foundation
          </h2>
        </div>
      </ScrollReveal>

      <div className="mt-8 space-y-5">
        {items.map((edu, index) => (
          <ScrollReveal key={edu.id} delay={index * 0.06}>
            <GlassPanel accent="cyan" cornerMarks className="p-6 sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] pb-5 sm:flex-row sm:items-start">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                      {edu.degree}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[var(--accent-secondary)] sm:text-base">
                      {edu.institution}
                    </p>
                  </div>
                </div>

                <span className="inline-flex w-fit shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-[var(--text-secondary)]">
                  {edu.period}
                </span>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {edu.details}
              </p>

              {edu.highlights.length > 0 && (
                <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {edu.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]"
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              )}
            </GlassPanel>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
