import { Briefcase, Calendar } from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ExperienceItem } from "@/types/portfolio";

interface ExperienceSectionProps {
  items: ExperienceItem[];
}

/** Displays internships, hackathons, technical activities, and practical engineering experience. */
export function ExperienceSection({ items }: ExperienceSectionProps) {
  return (
    <section
      id="experience"
      className="section-rhythm mx-auto max-w-6xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8"
    >
      <ScrollReveal>
        <div className="space-y-3">
          <SectionLabel index="05" label="Experience" accent="green" />
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Practical Experience &amp; Activities
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Internships, hackathons, technical activities, and hands-on learning
            experiences.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-8 space-y-4">
        {items.map((item, index) => (
          <ScrollReveal key={item.id} delay={index * 0.06}>
            <GlassPanel accent="green" className="p-6 sm:p-7">
              <div className="flex flex-col justify-between gap-3 border-b border-white/[0.07] pb-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
                    <Briefcase className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {item.organization}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="rounded-full border border-[var(--accent-primary)]/30 bg-[var(--accent-primary)]/10 px-3 py-1 text-[var(--accent-primary)]">
                    {item.type}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[var(--text-secondary)]">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                    <span>{item.period}</span>
                  </span>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.description}
              </p>
            </GlassPanel>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
