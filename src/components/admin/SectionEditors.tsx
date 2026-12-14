"use client";

import { Plus, Trash2 } from "lucide-react";
import { ImageUploader } from "@/components/admin/ImageUploader";
import type {
  AboutBlock,
  AchievementItem,
  EducationItem,
  ExperienceItem,
  PortfolioContent,
  ProjectItem,
  SectionKey,
  SocialLinkItem,
} from "@/types/portfolio";

export const adminInputClass =
  "w-full rounded-xl border border-white/12 bg-black/40 px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:text-sm";

export const adminLabelClass =
  "mb-1.5 block font-mono text-xs text-[var(--text-secondary)]";

interface SectionEditorPanelProps {
  sectionId: SectionKey;
  content: PortfolioContent;
  onUpdate: (updater: (prev: PortfolioContent) => PortfolioContent) => void;
  onRequestDelete: (
    target:
      | { kind: "delete-about"; id: string; title: string }
      | { kind: "delete-project"; id: string; name: string }
      | { kind: "delete-experience"; id: string; title: string }
      | { kind: "delete-education"; id: string; title: string }
      | { kind: "delete-achievement"; id: string; title: string }
      | { kind: "delete-contact"; id: string; title: string }
  ) => void;
}

/**
 * Reusable section editor shared between Mode A (Visual Editor) and Structured Tabs.
 */
export function SectionEditorPanel({
  sectionId,
  content,
  onUpdate,
  onRequestDelete,
}: SectionEditorPanelProps) {
  const addAboutBlock = () => {
    const newBlock: AboutBlock = {
      id: `about-${Date.now()}`,
      title: "New Topic",
      content: "Add your own sentences or details here.",
    };
    onUpdate((prev) => ({
      ...prev,
      about: [...prev.about, newBlock],
    }));
  };

  const addEducation = () => {
    const newEdu: EducationItem = {
      id: `edu-${Date.now()}`,
      degree: "New Degree or Coursework",
      institution: "Institution Name",
      period: "2026",
      details: "Summary of coursework or academic focus.",
      highlights: ["Key highlight or achievement"],
    };
    onUpdate((prev) => ({
      ...prev,
      education: [...prev.education, newEdu],
    }));
  };

  const addContact = () => {
    const newContact: SocialLinkItem = {
      id: `contact-${Date.now()}`,
      platform: "Other",
      label: "New Channel",
      value: "Handle or URL",
      href: null,
      isPlaceholder: false,
    };
    onUpdate((prev) => ({
      ...prev,
      contacts: [...prev.contacts, newContact],
    }));
  };

  const addProject = () => {
    const newProject: ProjectItem = {
      id: `project-${Date.now()}`,
      name: "New Project",
      description: "Describe what this project solves and how you built it.",
      technologies: ["Python", "Next.js"],
      imageUrl: null,
      githubUrl: null,
      liveDemoUrl: null,
      status: "In Progress",
      isPlaceholder: false,
    };
    onUpdate((prev) => ({
      ...prev,
      projects: [...prev.projects, newProject],
    }));
  };

  const addExperience = () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      type: "Technical Activity",
      title: "New Activity or Experience",
      organization: "Organization / Event",
      period: "2026",
      description: "Summarize what you built, learned, or contributed.",
      isPlaceholder: false,
    };
    onUpdate((prev) => ({
      ...prev,
      experience: [...prev.experience, newExp],
    }));
  };

  const addAchievement = () => {
    const newAch: AchievementItem = {
      id: `ach-${Date.now()}`,
      category: "Certificate",
      title: "New Certificate or Milestone",
      issuer: "Issuing Organization",
      date: "2026",
      description: "Details of this achievement or certification.",
      credentialUrl: null,
      isPlaceholder: false,
    };
    onUpdate((prev) => ({
      ...prev,
      achievements: [...prev.achievements, newAch],
    }));
  };

  if (sectionId === "home") {
    return (
      <div className="space-y-4">
        <ImageUploader
          label="Matrix Digital Portrait Photograph"
          folder="portrait"
          value={content.profile.portraitImageUrl}
          onChange={(url) =>
            onUpdate((prev) => ({
              ...prev,
              profile: { ...prev.profile, portraitImageUrl: url },
            }))
          }
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={adminLabelClass}>Full Name</label>
            <input
              className={adminInputClass}
              value={content.profile.fullName}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, fullName: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={adminLabelClass}>Headline / Degree Track</label>
            <input
              className={adminInputClass}
              value={content.profile.headline}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, headline: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={adminLabelClass}>Institution</label>
            <input
              className={adminInputClass}
              value={content.profile.institution}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  profile: { ...prev.profile, institution: e.target.value },
                }))
              }
            />
          </div>
          <div>
            <label className={adminLabelClass}>Focus Domains (comma separated)</label>
            <input
              className={adminInputClass}
              value={content.profile.focusDomains.join(", ")}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  profile: {
                    ...prev.profile,
                    focusDomains: e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean),
                  },
                }))
              }
            />
          </div>
        </div>

        <div>
          <label className={adminLabelClass}>Short Introduction</label>
          <textarea
            rows={3}
            className={adminInputClass}
            value={content.profile.shortIntro}
            onChange={(e) =>
              onUpdate((prev) => ({
                ...prev,
                profile: { ...prev.profile, shortIntro: e.target.value },
              }))
            }
          />
        </div>
      </div>
    );
  }

  if (sectionId === "about") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addAboutBlock}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3.5 py-2 font-mono text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Card</span>
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {content.about.map((block, idx) => (
            <div
              key={block.id}
              className="space-y-2.5 rounded-xl border border-white/10 bg-black/25 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-[var(--accent-secondary)]">
                  CARD #{idx + 1}
                </span>
                {content.about.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onRequestDelete({
                        kind: "delete-about",
                        id: block.id,
                        title: block.title,
                      })
                    }
                    className="inline-flex items-center gap-1 font-mono text-xs text-rose-300 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
              <label className={adminLabelClass}>Card Title</label>
              <input
                className={adminInputClass}
                value={block.title}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    about: prev.about.map((b, i) =>
                      i === idx ? { ...b, title: e.target.value } : b
                    ),
                  }))
                }
              />
              <label className={adminLabelClass}>Content</label>
              <textarea
                rows={3}
                className={adminInputClass}
                value={block.content}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    about: prev.about.map((b, i) =>
                      i === idx ? { ...b, content: e.target.value } : b
                    ),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (sectionId === "skills") {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {content.skills.map((group, idx) => (
          <div
            key={group.id}
            className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <p className="font-mono text-xs text-[var(--accent-primary)]">
              {group.category}
            </p>
            <div>
              <label className={adminLabelClass}>Summary</label>
              <textarea
                rows={2}
                className={adminInputClass}
                value={group.summary}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    skills: prev.skills.map((g, i) =>
                      i === idx ? { ...g, summary: e.target.value } : g
                    ),
                  }))
                }
              />
            </div>
            <div>
              <label className={adminLabelClass}>Skills (comma separated)</label>
              <input
                className={adminInputClass}
                value={group.skills.join(", ")}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    skills: prev.skills.map((g, i) =>
                      i === idx
                        ? {
                            ...g,
                            skills: e.target.value
                              .split(",")
                              .map((s) => s.trim())
                              .filter(Boolean),
                          }
                        : g
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sectionId === "projects") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3.5 py-2 font-mono text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Project</span>
          </button>
        </div>

        {content.projects.map((project, idx) => (
          <div
            key={project.id}
            className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--accent-secondary)]">
                PROJECT #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() =>
                  onRequestDelete({
                    kind: "delete-project",
                    id: project.id,
                    name: project.name,
                  })
                }
                className="inline-flex items-center gap-1 font-mono text-xs text-rose-300 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={adminLabelClass}>Project Name</label>
                <input
                  className={adminInputClass}
                  value={project.name}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      projects: prev.projects.map((p) =>
                        p.id === project.id
                          ? { ...p, name: e.target.value, isPlaceholder: false }
                          : p
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Status</label>
                <input
                  className={adminInputClass}
                  value={project.status}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      projects: prev.projects.map((p) =>
                        p.id === project.id
                          ? { ...p, status: e.target.value, isPlaceholder: false }
                          : p
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>GitHub Repository URL</label>
                <input
                  className={adminInputClass}
                  placeholder="https://github.com/..."
                  value={project.githubUrl ?? ""}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      projects: prev.projects.map((p) =>
                        p.id === project.id
                          ? { ...p, githubUrl: e.target.value.trim() || null }
                          : p
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Live Demo URL</label>
                <input
                  className={adminInputClass}
                  placeholder="https://..."
                  value={project.liveDemoUrl ?? ""}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      projects: prev.projects.map((p) =>
                        p.id === project.id
                          ? { ...p, liveDemoUrl: e.target.value.trim() || null }
                          : p
                      ),
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <label className={adminLabelClass}>Technologies (comma separated)</label>
              <input
                className={adminInputClass}
                value={project.technologies.join(", ")}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    projects: prev.projects.map((p) =>
                      p.id === project.id
                        ? {
                            ...p,
                            technologies: e.target.value
                              .split(",")
                              .map((t) => t.trim())
                              .filter(Boolean),
                          }
                        : p
                    ),
                  }))
                }
              />
            </div>

            <div>
              <label className={adminLabelClass}>Description</label>
              <textarea
                rows={3}
                className={adminInputClass}
                value={project.description}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    projects: prev.projects.map((p) =>
                      p.id === project.id
                        ? { ...p, description: e.target.value, isPlaceholder: false }
                        : p
                    ),
                  }))
                }
              />
            </div>

            <ImageUploader
              label="Project Preview Image"
              folder="projects"
              value={project.imageUrl}
              onChange={(url) =>
                onUpdate((prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.id === project.id ? { ...p, imageUrl: url } : p
                  ),
                }))
              }
            />
          </div>
        ))}
      </div>
    );
  }

  if (sectionId === "experience") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addExperience}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3.5 py-2 font-mono text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Entry</span>
          </button>
        </div>

        {content.experience.map((exp) => (
          <div
            key={exp.id}
            className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onRequestDelete({
                    kind: "delete-experience",
                    id: exp.id,
                    title: exp.title,
                  })
                }
                className="inline-flex items-center gap-1 font-mono text-xs text-rose-300 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={adminLabelClass}>Category</label>
                <select
                  className={adminInputClass}
                  value={exp.type}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      experience: prev.experience.map((item) =>
                        item.id === exp.id
                          ? {
                              ...item,
                              type: e.target.value as ExperienceItem["type"],
                              isPlaceholder: false,
                            }
                          : item
                      ),
                    }))
                  }
                >
                  <option value="Internship">Internship</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Technical Activity">Technical Activity</option>
                  <option value="Practical Experience">Practical Experience</option>
                </select>
              </div>
              <div>
                <label className={adminLabelClass}>Period</label>
                <input
                  className={adminInputClass}
                  value={exp.period}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      experience: prev.experience.map((item) =>
                        item.id === exp.id ? { ...item, period: e.target.value } : item
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Title</label>
                <input
                  className={adminInputClass}
                  value={exp.title}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      experience: prev.experience.map((item) =>
                        item.id === exp.id
                          ? { ...item, title: e.target.value, isPlaceholder: false }
                          : item
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Organization</label>
                <input
                  className={adminInputClass}
                  value={exp.organization}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      experience: prev.experience.map((item) =>
                        item.id === exp.id
                          ? { ...item, organization: e.target.value }
                          : item
                      ),
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <label className={adminLabelClass}>Description</label>
              <textarea
                rows={3}
                className={adminInputClass}
                value={exp.description}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    experience: prev.experience.map((item) =>
                      item.id === exp.id
                        ? { ...item, description: e.target.value }
                        : item
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sectionId === "education") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addEducation}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3.5 py-2 font-mono text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Education</span>
          </button>
        </div>

        {content.education.map((edu, idx) => (
          <div
            key={edu.id}
            className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-[var(--accent-secondary)]">
                EDUCATION #{idx + 1}
              </span>
              <button
                type="button"
                onClick={() =>
                  onRequestDelete({
                    kind: "delete-education",
                    id: edu.id,
                    title: edu.degree,
                  })
                }
                className="inline-flex items-center gap-1 font-mono text-xs text-rose-300 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={adminLabelClass}>Degree</label>
                <input
                  className={adminInputClass}
                  value={edu.degree}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      education: prev.education.map((item) =>
                        item.id === edu.id ? { ...item, degree: e.target.value } : item
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Institution</label>
                <input
                  className={adminInputClass}
                  value={edu.institution}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      education: prev.education.map((item) =>
                        item.id === edu.id
                          ? { ...item, institution: e.target.value }
                          : item
                      ),
                    }))
                  }
                />
              </div>
            </div>
            <div>
              <label className={adminLabelClass}>Period / Timeline</label>
              <input
                className={adminInputClass}
                value={edu.period}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    education: prev.education.map((item) =>
                      item.id === edu.id ? { ...item, period: e.target.value } : item
                    ),
                  }))
                }
              />
            </div>
            <div>
              <label className={adminLabelClass}>Details</label>
              <textarea
                rows={3}
                className={adminInputClass}
                value={edu.details}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    education: prev.education.map((item) =>
                      item.id === edu.id ? { ...item, details: e.target.value } : item
                    ),
                  }))
                }
              />
            </div>
            <div>
              <label className={adminLabelClass}>Highlights (one per line)</label>
              <textarea
                rows={3}
                className={adminInputClass}
                value={edu.highlights.join("\n")}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    education: prev.education.map((item) =>
                      item.id === edu.id
                        ? {
                            ...item,
                            highlights: e.target.value
                              .split("\n")
                              .map((line) => line.trim())
                              .filter(Boolean),
                          }
                        : item
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sectionId === "achievements") {
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={addAchievement}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3.5 py-2 font-mono text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Achievement</span>
          </button>
        </div>

        {content.achievements.map((ach) => (
          <div
            key={ach.id}
            className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onRequestDelete({
                    kind: "delete-achievement",
                    id: ach.id,
                    title: ach.title,
                  })
                }
                className="inline-flex items-center gap-1 font-mono text-xs text-rose-300 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={adminLabelClass}>Category</label>
                <select
                  className={adminInputClass}
                  value={ach.category}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      achievements: prev.achievements.map((item) =>
                        item.id === ach.id
                          ? {
                              ...item,
                              category: e.target.value as AchievementItem["category"],
                              isPlaceholder: false,
                            }
                          : item
                      ),
                    }))
                  }
                >
                  <option value="Certificate">Certificate</option>
                  <option value="Award">Award</option>
                  <option value="Milestone">Milestone</option>
                </select>
              </div>
              <div>
                <label className={adminLabelClass}>Date</label>
                <input
                  className={adminInputClass}
                  value={ach.date}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      achievements: prev.achievements.map((item) =>
                        item.id === ach.id ? { ...item, date: e.target.value } : item
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Title</label>
                <input
                  className={adminInputClass}
                  value={ach.title}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      achievements: prev.achievements.map((item) =>
                        item.id === ach.id
                          ? { ...item, title: e.target.value, isPlaceholder: false }
                          : item
                      ),
                    }))
                  }
                />
              </div>
              <div>
                <label className={adminLabelClass}>Issuer</label>
                <input
                  className={adminInputClass}
                  value={ach.issuer}
                  onChange={(e) =>
                    onUpdate((prev) => ({
                      ...prev,
                      achievements: prev.achievements.map((item) =>
                        item.id === ach.id ? { ...item, issuer: e.target.value } : item
                      ),
                    }))
                  }
                />
              </div>
            </div>

            <div>
              <label className={adminLabelClass}>Credential URL (optional)</label>
              <input
                className={adminInputClass}
                placeholder="https://..."
                value={ach.credentialUrl ?? ""}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    achievements: prev.achievements.map((item) =>
                      item.id === ach.id
                        ? { ...item, credentialUrl: e.target.value.trim() || null }
                        : item
                    ),
                  }))
                }
              />
            </div>

            <div>
              <label className={adminLabelClass}>Description</label>
              <textarea
                rows={2}
                className={adminInputClass}
                value={ach.description}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    achievements: prev.achievements.map((item) =>
                      item.id === ach.id
                        ? { ...item, description: e.target.value }
                        : item
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Contact section
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={addContact}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/50 bg-[var(--accent-primary)]/15 px-3.5 py-2 font-mono text-xs text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/25"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Add Channel</span>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {content.contacts.map((contact) => (
          <div
            key={contact.id}
            className="space-y-3 rounded-xl border border-white/10 bg-black/25 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-xs text-[var(--accent-secondary)]">
                {contact.platform}
              </p>
              <button
                type="button"
                onClick={() =>
                  onRequestDelete({
                    kind: "delete-contact",
                    id: contact.id,
                    title: contact.label,
                  })
                }
                className="inline-flex items-center gap-1 font-mono text-xs text-rose-300 hover:underline"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
            <div>
              <label className={adminLabelClass}>Platform</label>
              <select
                className={adminInputClass}
                value={contact.platform}
                onChange={(e) =>
                  onUpdate((prev) => ({
                    ...prev,
                    contacts: prev.contacts.map((c) =>
                      c.id === contact.id
                        ? {
                            ...c,
                            platform: e.target.value as SocialLinkItem["platform"],
                          }
                        : c
                    ),
                  }))
                }
              >
                <option value="Email">Email</option>
                <option value="GitHub">GitHub</option>
                <option value="LinkedIn">LinkedIn</option>
                <option value="Website">Website</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className={adminLabelClass}>Display Label</label>
            <input
              className={adminInputClass}
              value={contact.label}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  contacts: prev.contacts.map((c) =>
                    c.id === contact.id ? { ...c, label: e.target.value } : c
                  ),
                }))
              }
            />
          </div>
          <div>
            <label className={adminLabelClass}>Display Value</label>
            <input
              className={adminInputClass}
              value={contact.value}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  contacts: prev.contacts.map((c) =>
                    c.id === contact.id
                      ? { ...c, value: e.target.value, isPlaceholder: false }
                      : c
                  ),
                }))
              }
            />
          </div>
          <div>
            <label className={adminLabelClass}>
              Link (<code>mailto:...</code> or <code>https://...</code>)
            </label>
            <input
              className={adminInputClass}
              placeholder={
                contact.platform === "Email"
                  ? "mailto:you@example.com"
                  : "https://..."
              }
              value={contact.href ?? ""}
              onChange={(e) =>
                onUpdate((prev) => ({
                  ...prev,
                  contacts: prev.contacts.map((c) =>
                    c.id === contact.id
                      ? {
                          ...c,
                          href: e.target.value.trim() || null,
                          isPlaceholder: !e.target.value.trim(),
                        }
                      : c
                  ),
                }))
              }
            />
          </div>
        </div>
        ))}
      </div>
    </div>
  );
}
