import { BookOpen, Compass, Cpu, Sparkles } from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { AboutBlock } from "@/types/portfolio";

interface AboutSectionProps {
  items: AboutBlock[];
}

const iconForId = (id: string) => {
  switch (id) {
    case "education-bg":
      return BookOpen;
    case "interests":
      return Sparkles;
    case "learning-journey":
      return Cpu;
    default:
      return Compass;
  }
};

/** Displays educational background, interests, learning journey, and career direction. */
export function AboutSection({ items }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="section-rhythm mx-auto max-w-6xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8"
    >
      <ScrollReveal>
        <div className="space-y-3">
          <SectionLabel index="02" label="About" accent="cyan" />
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Engineering Mindset &amp; Direction
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            A grounded look at my academic path, core technical curiosity, and
            how I am building software and AI/ML foundations.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {items.map((block, index) => {
          const Icon = iconForId(block.id);
          const accent = index % 2 === 0 ? "green" : "cyan";

          return (
            <ScrollReveal key={block.id} delay={index * 0.06}>
              <InteractiveCard accent={accent} className="h-full p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
                      accent === "green"
                        ? "border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
                        : "border-[var(--accent-secondary)]/35 bg-[var(--accent-secondary)]/10 text-[var(--accent-secondary)]"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    {block.title}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {block.content}
                </p>
              </InteractiveCard>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
