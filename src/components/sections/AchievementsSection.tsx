import { Award, ExternalLink, Medal } from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { sanitizeSafeHref } from "@/lib/content/urls";
import type { AchievementItem } from "@/types/portfolio";

interface AchievementsSectionProps {
  items: AchievementItem[];
}

/** Displays certificates, awards, and technical milestones. */
export function AchievementsSection({ items }: AchievementsSectionProps) {
  return (
    <section
      id="achievements"
      className="section-rhythm mx-auto max-w-6xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8"
    >
      <ScrollReveal>
        <div className="space-y-3">
          <SectionLabel index="07" label="Achievements" accent="green" />
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Certificates, Awards &amp; Milestones
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Verified certifications, recognitions, and engineering milestones
            managed from the Admin Dashboard.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {items.map((item, index) => {
          const Icon = item.category === "Award" ? Medal : Award;
          const accent = index % 2 === 0 ? "green" : "cyan";
          const safeCredentialUrl = sanitizeSafeHref(item.credentialUrl);

          return (
            <ScrollReveal key={item.id} delay={index * 0.06}>
              <InteractiveCard accent={accent} className="h-full p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="font-mono text-[10px] tracking-wider text-[var(--accent-secondary)] uppercase">
                        {item.category} {"//"} {item.date}
                      </span>
                      <h3 className="mt-1 font-display text-lg font-semibold text-[var(--text-primary)]">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {item.issuer}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {item.description}
                </p>

                {safeCredentialUrl && (
                  <div className="mt-4 border-t border-white/[0.07] pt-3">
                    <a
                      href={safeCredentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent-primary)] hover:underline"
                    >
                      <span>View Credential</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}
              </InteractiveCard>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
