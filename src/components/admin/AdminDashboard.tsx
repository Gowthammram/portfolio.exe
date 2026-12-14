"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  LayoutPanelLeft,
  ListChecks,
  Rocket,
  RotateCcw,
  Save,
  ShieldCheck,
  Sliders,
  Terminal,
} from "lucide-react";
import { AdvancedSettingsPanel } from "@/components/admin/AdvancedSettingsPanel";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import { SectionEditorPanel } from "@/components/admin/SectionEditors";
import { VisualEditor } from "@/components/admin/VisualEditor";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { GlassPanel } from "@/components/ui/GlassPanel";
import {
  DEFAULT_THEME_SETTINGS,
  type LoadedPortfolioPayload,
  type ThemeSettings,
} from "@/lib/content/theme";
import { DEFAULT_ANIMATION_SETTINGS } from "@/lib/motion/config";
import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent, SectionKey } from "@/types/portfolio";

type StudioMode = "visual" | "advanced" | "forms";

const FORM_TABS: { id: SectionKey; label: string }[] = [
  { id: "home", label: "Profile & Hero" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "achievements", label: "Achievements" },
  { id: "contact", label: "Contact" },
];

interface AdminDashboardProps {
  adminEmail: string;
  initialData: LoadedPortfolioPayload;
}

/**
 * Private CMS Studio for GOWTHAM.EXE.
 * Unifies Mode A (Visual Editor), Mode B (Advanced Settings), and Structured Forms
 * with Draft / Preview / Publish / Discard controls.
 */
export function AdminDashboard({
  adminEmail,
  initialData,
}: AdminDashboardProps) {
  const router = useRouter();
  const [studioMode, setStudioMode] = useState<StudioMode>("visual");
  const [content, setContent] = useState<PortfolioContent>(initialData.content);
  const [theme, setTheme] = useState<ThemeSettings>(initialData.theme);
  const [animation, setAnimation] = useState<AnimationSettings>(
    initialData.animation
  );
  const [activeFormTab, setActiveFormTab] = useState<SectionKey>("home");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(
    initialData.loadError
      ? { type: "error", text: initialData.loadError }
      : null
  );

  const [confirmAction, setConfirmAction] = useState<
    | null
    | { kind: "publish" }
    | { kind: "discard" }
    | { kind: "reset-settings" }
    | { kind: "delete-about"; id: string; title: string }
    | { kind: "delete-project"; id: string; name: string }
    | { kind: "delete-experience"; id: string; title: string }
    | { kind: "delete-education"; id: string; title: string }
    | { kind: "delete-achievement"; id: string; title: string }
    | { kind: "delete-contact"; id: string; title: string }
  >(null);

  const showBanner = (type: "success" | "error", text: string) => {
    setStatusBanner({ type, text });
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const readJsonResponse = async <T,>(response: Response): Promise<T> => {
    if (
      response.redirected ||
      response.headers.get("content-type")?.includes("text/html")
    ) {
      return {
        error: "Admin session expired or redirected. Please refresh and sign in again.",
      } as T;
    }
    const raw = await response.text();
    if (!raw) return {} as T;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return {} as T;
    }
  };

  const updateContent = (updater: (prev: PortfolioContent) => PortfolioContent) => {
    setContent(updater);
    setDirty(true);
    setStatusBanner(null);
  };

  const updateTheme = (updater: (prev: ThemeSettings) => ThemeSettings) => {
    setTheme(updater);
    setDirty(true);
    setStatusBanner(null);
  };

  const updateAnimation = (
    updater: (prev: AnimationSettings) => AnimationSettings
  ) => {
    setAnimation(updater);
    setDirty(true);
    setStatusBanner(null);
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    setSaving(true);
    setStatusBanner(null);
    try {
      const response = await fetch("/api/admin/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, theme, animation }),
      });
      const data = await readJsonResponse<{ error?: string; ok?: boolean }>(
        response
      );
      if (!response.ok || !data.ok) {
        showBanner(
          "error",
          data.error ?? `Failed to save draft (HTTP ${response.status}).`
        );
        return false;
      }
      setDirty(false);
      showBanner(
        "success",
        "Draft saved safely. Public visitors will not see changes until you click Publish."
      );
      return true;
    } catch {
      showBanner("error", "Network error while saving draft.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPreview = async () => {
    if (dirty) {
      const saved = await handleSaveDraft();
      if (!saved) return;
    }
    router.push("/admin/preview");
    router.refresh();
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatusBanner(null);
    try {
      if (dirty || initialData.source === "local-fallback") {
        const saved = await handleSaveDraft();
        if (!saved) return;
      }

      const response = await fetch("/api/admin/publish", { method: "POST" });
      const data = await readJsonResponse<{ error?: string; ok?: boolean }>(
        response
      );
      if (!response.ok || !data.ok) {
        showBanner(
          "error",
          data.error ?? `Failed to publish changes (HTTP ${response.status}).`
        );
        return;
      }

      showBanner(
        "success",
        "Published successfully! Your public portfolio is now live with your latest updates."
      );
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? `Publishing error: ${err.message}`
          : "Network error while publishing.";
      showBanner("error", message);
    } finally {
      setPublishing(false);
      setConfirmAction(null);
    }
  };

  const handleDiscard = async () => {
    setDiscarding(true);
    setStatusBanner(null);
    try {
      const response = await fetch("/api/admin/discard", { method: "POST" });
      const data = await readJsonResponse<{
        error?: string;
        ok?: boolean;
        data?: LoadedPortfolioPayload;
      }>(response);
      if (!response.ok || !data.ok || !data.data) {
        showBanner(
          "error",
          data.error ?? `Failed to discard draft (HTTP ${response.status}).`
        );
        return;
      }
      setContent(data.data.content);
      setTheme(data.data.theme);
      setAnimation(data.data.animation);
      setDirty(false);
      showBanner(
        "success",
        "Draft reverted to currently published content and settings."
      );
    } catch {
      showBanner("error", "Network error while discarding draft.");
    } finally {
      setDiscarding(false);
      setConfirmAction(null);
    }
  };

  const handleConfirmedAction = async () => {
    if (!confirmAction) return;
    if (confirmAction.kind === "publish") {
      await handlePublish();
    } else if (confirmAction.kind === "discard") {
      await handleDiscard();
    } else if (confirmAction.kind === "reset-settings") {
      setTheme(DEFAULT_THEME_SETTINGS);
      setAnimation(DEFAULT_ANIMATION_SETTINGS);
      setDirty(true);
      showBanner(
        "success",
        "Theme and animation settings reset to defaults in draft. Save or Publish to keep."
      );
      setConfirmAction(null);
    } else if (confirmAction.kind === "delete-about") {
      updateContent((prev) => ({
        ...prev,
        about: prev.about.filter((b) => b.id !== confirmAction.id),
      }));
      setConfirmAction(null);
    } else if (confirmAction.kind === "delete-project") {
      updateContent((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== confirmAction.id),
      }));
      setConfirmAction(null);
    } else if (confirmAction.kind === "delete-experience") {
      updateContent((prev) => ({
        ...prev,
        experience: prev.experience.filter((e) => e.id !== confirmAction.id),
      }));
      setConfirmAction(null);
    } else if (confirmAction.kind === "delete-education") {
      updateContent((prev) => ({
        ...prev,
        education: prev.education.filter((ed) => ed.id !== confirmAction.id),
      }));
      setConfirmAction(null);
    } else if (confirmAction.kind === "delete-achievement") {
      updateContent((prev) => ({
        ...prev,
        achievements: prev.achievements.filter((a) => a.id !== confirmAction.id),
      }));
      setConfirmAction(null);
    } else if (confirmAction.kind === "delete-contact") {
      updateContent((prev) => ({
        ...prev,
        contacts: prev.contacts.filter((c) => c.id !== confirmAction.id),
      }));
      setConfirmAction(null);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1440px] min-w-0 flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Studio Bar */}
      <header className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 xl:flex-row xl:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]">
            <Terminal className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--accent-primary)] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="break-all">Admin Session // {adminEmail}</span>
            </div>
            <h1 className="font-display text-xl font-semibold text-[var(--text-primary)] sm:text-2xl">
              GOWTHAM.EXE // Studio CMS
            </h1>
          </div>
        </div>

        {/* Mode Switcher + Draft / Publish Actions */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs sm:gap-2.5">
          <div className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-white/12 bg-black/40 p-1 sm:w-auto">
            <button
              type="button"
              onClick={() => setStudioMode("visual")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors sm:flex-initial sm:px-3 ${
                studioMode === "visual"
                  ? "bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutPanelLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Mode A: Visual</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("advanced")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors sm:flex-initial sm:px-3 ${
                studioMode === "advanced"
                  ? "bg-[var(--accent-secondary)]/20 text-[var(--accent-secondary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Sliders className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Mode B: Settings</span>
            </button>
            <button
              type="button"
              onClick={() => setStudioMode("forms")}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors sm:flex-initial sm:px-3 ${
                studioMode === "forms"
                  ? "bg-white/15 text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <ListChecks className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Forms</span>
            </button>
          </div>

          <span
            className={`rounded-full border px-3 py-1 text-[11px] ${
              dirty
                ? "border-amber-400/40 bg-amber-400/10 text-amber-200"
                : "border-white/10 bg-white/[0.03] text-[var(--text-muted)]"
            }`}
          >
            {dirty ? "UNSAVED EDITS" : "DRAFT SYNCED"}
          </span>

          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2 text-[var(--text-primary)] transition-colors hover:border-[var(--accent-secondary)]/60 disabled:opacity-50"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? "Saving..." : "Save Draft"}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenPreview}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-secondary)]/40 bg-[var(--accent-secondary)]/10 px-3.5 py-2 text-[var(--accent-secondary)] transition-colors hover:bg-[var(--accent-secondary)]/20 disabled:opacity-50"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction({ kind: "publish" })}
            disabled={publishing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 px-3.5 py-2 text-[var(--accent-primary)] transition-colors hover:bg-[var(--accent-primary)]/25 disabled:opacity-50"
          >
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Publish</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction({ kind: "discard" })}
            disabled={discarding}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-rose-200 transition-colors hover:bg-rose-500/20 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Discard</span>
          </button>

          <SignOutButton />
        </div>
      </header>

      {statusBanner && (
        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
            statusBanner.type === "success"
              ? "border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)]"
              : "border-rose-500/40 bg-rose-500/10 text-rose-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* Mode A: Visual Editor */}
      {studioMode === "visual" && (
        <VisualEditor
          content={content}
          theme={theme}
          animation={animation}
          onUpdate={updateContent}
          onRequestDelete={setConfirmAction}
        />
      )}

      {/* Mode B: Advanced Settings */}
      {studioMode === "advanced" && (
        <AdvancedSettingsPanel
          content={content}
          theme={theme}
          animation={animation}
          onUpdateTheme={updateTheme}
          onUpdateAnimation={updateAnimation}
          onRequestReset={() => setConfirmAction({ kind: "reset-settings" })}
        />
      )}

      {/* Classic Structured Form Tabs */}
      {studioMode === "forms" && (
        <div className="space-y-4">
          <nav aria-label="Admin form sections" className="flex flex-wrap gap-2">
            {FORM_TABS.map((tab) => {
              const active = activeFormTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFormTab(tab.id)}
                  className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition-colors ${
                    active
                      ? "border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/15 text-[var(--accent-primary)]"
                      : "border-white/10 bg-white/[0.025] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <GlassPanel accent="green" className="p-6 sm:p-8">
            <SectionEditorPanel
              sectionId={activeFormTab}
              content={content}
              onUpdate={updateContent}
              onRequestDelete={setConfirmAction}
            />
          </GlassPanel>
        </div>
      )}

      <ConfirmModal
        open={confirmAction !== null}
        title={
          confirmAction?.kind === "publish"
            ? "Publish Changes to Live Site?"
            : confirmAction?.kind === "discard"
            ? "Discard Unsaved Draft Changes?"
            : confirmAction?.kind === "reset-settings"
            ? "Reset Visual & Motion Settings?"
            : "Delete Entry?"
        }
        description={
          confirmAction?.kind === "publish"
            ? "This will replace the public live portfolio with your current draft content and settings."
            : confirmAction?.kind === "discard"
            ? "All unpublished draft edits will be overwritten with your currently published snapshot."
            : confirmAction?.kind === "reset-settings"
            ? "This restores default Matrix Emerald colors, Space Grotesk typography, and balanced animation settings in your draft."
            : `Remove "${
                confirmAction?.kind === "delete-project"
                  ? confirmAction.name
                  : confirmAction?.kind === "delete-about" ||
                    confirmAction?.kind === "delete-experience" ||
                    confirmAction?.kind === "delete-education" ||
                    confirmAction?.kind === "delete-achievement" ||
                    confirmAction?.kind === "delete-contact"
                  ? confirmAction.title
                  : ""
              }" from the draft?`
        }
        confirmLabel={
          confirmAction?.kind === "publish"
            ? "Publish Live"
            : confirmAction?.kind === "discard"
            ? "Discard Draft"
            : confirmAction?.kind === "reset-settings"
            ? "Reset Defaults"
            : "Delete"
        }
        danger={confirmAction?.kind !== "publish"}
        loading={publishing || discarding}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleConfirmedAction}
      />
    </main>
  );
}
