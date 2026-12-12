import type { CSSProperties, ReactNode } from "react";
import { AnimationProvider } from "@/components/effects/AnimationProvider";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PageTransition } from "@/components/layout/PageTransition";
import { AboutSection } from "@/components/sections/AboutSection";
import { AchievementsSection } from "@/components/sections/AchievementsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { EducationSection } from "@/components/sections/EducationSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { SkillsSection } from "@/components/sections/SkillsSection";
import { DEFAULT_THEME_SETTINGS, type ThemeSettings } from "@/lib/content/theme";
import { DEFAULT_ANIMATION_SETTINGS } from "@/lib/motion/config";
import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent, SectionKey } from "@/types/portfolio";

interface PortfolioViewProps {
  content: PortfolioContent;
  theme?: ThemeSettings;
  animation?: AnimationSettings;
  /** Visual Editor integration: highlights & allows clicking sections to select them. */
  selectedSectionId?: SectionKey | null;
  onSelectSection?: (id: SectionKey) => void;
}

const widthClassMap: Record<ThemeSettings["containerWidth"], string> = {
  compact: "[&_.max-w-6xl]:max-w-5xl",
  standard: "",
  wide: "[&_.max-w-6xl]:max-w-7xl",
};

/**
 * Shared portfolio renderer used by the live public website, /admin/preview,
 * and Mode A Visual Editor's interactive preview canvas.
 */
export function PortfolioView({
  content,
  theme = DEFAULT_THEME_SETTINGS,
  animation = DEFAULT_ANIMATION_SETTINGS,
  selectedSectionId,
  onSelectSection,
}: PortfolioViewProps) {
  const orderedSections = [...content.sections]
    .filter((section) => section.visible)
    .sort((a, b) => a.order - b.order);

  const styleOverrides = {
    "--accent-primary": theme.primaryColor,
    "--accent-secondary": theme.secondaryColor,
    "--section-space": theme.sectionSpacing,
    "--grid-opacity": String(theme.gridOpacity),
  } as CSSProperties;

  const sectionMap: Record<SectionKey, ReactNode> = {
    home: <HeroSection profile={content.profile} />,
    about: <AboutSection items={content.about} />,
    skills: <SkillsSection groups={content.skills} />,
    projects: <ProjectsSection projects={content.projects} />,
    experience: <ExperienceSection items={content.experience} />,
    education: <EducationSection items={content.education} />,
    achievements: <AchievementsSection items={content.achievements} />,
    contact: <ContactSection contacts={content.contacts} />,
  };

  const isEditorInteractive = typeof onSelectSection === "function";

  return (
    <AnimationProvider initialSettings={animation}>
      <div
        style={styleOverrides}
        data-font-preset={theme.fontPreset}
        className={`flex min-h-dvh min-w-0 flex-col ${widthClassMap[theme.containerWidth]}`}
      >
        <Navbar sections={content.sections} navStyle={theme.navStyle} />

        <PageTransition className="min-w-0 flex-1">
          <main>
            {orderedSections.map((section) => {
              const isSelected = selectedSectionId === section.id;
              return (
                <div
                  key={section.id}
                  id={`preview-wrapper-${section.id}`}
                  onClick={
                    isEditorInteractive
                      ? () => onSelectSection(section.id)
                      : undefined
                  }
                  className={
                    isEditorInteractive
                      ? `relative cursor-pointer transition-all ${
                          isSelected
                            ? "ring-2 ring-[var(--accent-primary)] ring-inset"
                            : "hover:ring-1 hover:ring-[var(--accent-secondary)]/50 hover:ring-inset"
                        }`
                      : undefined
                  }
                >
                  {isEditorInteractive && (
                    <span
                      className={`pointer-events-none absolute top-2.5 right-3 z-30 rounded-md border px-2 py-0.5 font-mono text-[10px] uppercase ${
                        isSelected
                          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                          : "border-white/15 bg-black/75 text-[var(--text-muted)]"
                      }`}
                    >
                      {section.label}
                    </span>
                  )}
                  {sectionMap[section.id]}
                </div>
              );
            })}
          </main>
        </PageTransition>

        <Footer />
      </div>
    </AnimationProvider>
  );
}
