import { ExternalLink, FolderGit2, Layers } from "lucide-react";
import { ScrollReveal } from "@/components/effects/ScrollReveal";
import { InteractiveCard } from "@/components/ui/InteractiveCard";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { sanitizeSafeHref } from "@/lib/content/urls";
import type { ProjectItem } from "@/types/portfolio";

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

/**
 * Displays portfolio projects (starting with FoodBridge AI and Amulya Companion placeholders)
 * with image preview slot, tech badges, status, and conditional repository/demo links.
 */
export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      className="section-rhythm mx-auto max-w-6xl border-b border-white/[0.06] px-4 sm:px-6 lg:px-8"
    >
      <ScrollReveal>
        <div className="space-y-3">
          <SectionLabel index="04" label="Projects" accent="cyan" />
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Featured &amp; Upcoming Work
          </h2>
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Projects exploring Artificial Intelligence, Machine Learning, and
            full-stack software development. All entries, links, and media are
            configurable through the Admin Dashboard.
          </p>
        </div>
      </ScrollReveal>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {projects.map((project, index) => {
          const accent = index % 2 === 0 ? "cyan" : "green";
          const safeImageUrl = sanitizeSafeHref(project.imageUrl);
          const safeGithubUrl = sanitizeSafeHref(project.githubUrl);
          const safeDemoUrl = sanitizeSafeHref(project.liveDemoUrl);

          return (
            <ScrollReveal key={project.id} delay={index * 0.08}>
              <InteractiveCard accent={accent} className="flex h-full flex-col">
                {/* Project Visual Slot */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/[0.07] bg-[#040709]">
                  {safeImageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={safeImageUrl}
                      alt={`${project.name} preview`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="matrix-grid-surface flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[var(--accent-secondary)]">
                        <Layers className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="font-mono text-[11px] tracking-wider text-[var(--text-muted)] uppercase">
                        Project Preview Image // Upload in Admin
                      </p>
                    </div>
                  )}

                  <span className="absolute top-3 right-3 rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-[10px] tracking-wider text-[var(--accent-primary)] uppercase backdrop-blur-md">
                    {project.status}
                  </span>
                </div>

                {/* Project Metadata */}
                <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
                  <div className="space-y-3">
                    <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                      {project.name}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {project.description}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-[var(--text-secondary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* External Links (only active when real safe URLs are configured) */}
                  <div className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-4 font-mono text-xs">
                    {safeGithubUrl ? (
                      <a
                        href={safeGithubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]/60 hover:text-[var(--accent-primary)]"
                      >
                        <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>GitHub Repo</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-1.5 text-[var(--text-muted)]">
                        <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Repo Link Pending</span>
                      </span>
                    )}

                    {safeDemoUrl ? (
                      <a
                        href={safeDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-secondary)]/40 bg-[var(--accent-secondary)]/10 px-3 py-1.5 text-[var(--accent-secondary)] transition-colors hover:border-[var(--accent-secondary)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Live Demo</span>
                      </a>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-1.5 text-[var(--text-muted)]">
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Demo Pending</span>
                      </span>
                    )}
                  </div>
                </div>
              </InteractiveCard>
            </ScrollReveal>
          );
        })}
      </div>
    </section>
  );
}
