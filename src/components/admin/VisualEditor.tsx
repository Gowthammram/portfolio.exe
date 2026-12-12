"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react";
import { SectionEditorPanel } from "@/components/admin/SectionEditors";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { GlassPanel } from "@/components/ui/GlassPanel";
import type { ThemeSettings } from "@/lib/content/theme";
import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent, SectionKey } from "@/types/portfolio";

type PreviewViewport = "desktop" | "tablet" | "mobile";

interface VisualEditorProps {
  content: PortfolioContent;
  theme: ThemeSettings;
  animation: AnimationSettings;
  onUpdate: (updater: (prev: PortfolioContent) => PortfolioContent) => void;
  onRequestDelete: (
    target:
      | { kind: "delete-project"; id: string; name: string }
      | { kind: "delete-experience"; id: string; title: string }
      | { kind: "delete-achievement"; id: string; title: string }
  ) => void;
}

const viewportWidthMap: Record<PreviewViewport, string> = {
  desktop: "w-full",
  tablet: "mx-auto w-full max-w-[768px]",
  mobile: "mx-auto w-full max-w-[390px]",
};

/**
 * Mode A: Visual Editor with live interactive website preview, click-to-select
 * sections, inline editing, section visibility toggles, and section reordering.
 */
export function VisualEditor({
  content,
  theme,
  animation,
  onUpdate,
  onRequestDelete,
}: VisualEditorProps) {
  const [selectedSection, setSelectedSection] = useState<SectionKey>("home");
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");

  const sortedSections = [...content.sections].sort((a, b) => a.order - b.order);

  const handleSelectSection = (id: SectionKey) => {
    setSelectedSection(id);
    const previewEl = document.getElementById(`preview-wrapper-${id}`);
    previewEl?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const toggleVisibility = (id: SectionKey) => {
    if (id === "home") return; // Keep primary hero section anchored
    onUpdate((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s
      ),
    }));
  };

  const moveSection = (id: SectionKey, direction: -1 | 1) => {
    const ordered = [...content.sections].sort((a, b) => a.order - b.order);
    const idx = ordered.findIndex((s) => s.id === id);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= ordered.length) return;
    if (ordered[idx].id === "home" || ordered[targetIdx].id === "home") return;

    const swapped = [...ordered];
    const temp = swapped[idx];
    swapped[idx] = swapped[targetIdx];
    swapped[targetIdx] = temp;

    const renumbered = swapped.map((sec, i) => ({ ...sec, order: i + 1 }));
    onUpdate((prev) => ({ ...prev, sections: renumbered }));
  };

  const selectedMeta =
    sortedSections.find((s) => s.id === selectedSection) ?? sortedSections[0];

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      {/* Left Column: Section Layout + Contextual Inspector */}
      <div className="min-w-0 space-y-5 xl:col-span-5">
        <GlassPanel accent="green" className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold">
              Sections &amp; Order
            </h2>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Click to edit
            </span>
          </div>

          <div className="space-y-2">
            {sortedSections.map((sec, index) => {
              const isSelected = sec.id === selectedSection;
              const isHome = sec.id === "home";

              return (
                <div
                  key={sec.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-colors ${
                    isSelected
                      ? "border-[var(--accent-primary)]/60 bg-[var(--accent-primary)]/12"
                      : "border-white/10 bg-black/25 hover:border-white/25"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectSection(sec.id)}
                    className="flex flex-1 items-center gap-2.5 text-left font-mono text-xs"
                  >
                    <span className="text-[var(--text-muted)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={
                        sec.visible
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-muted)] line-through"
                      }
                    >
                      {sec.label}
                    </span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={isHome || index <= 1}
                      onClick={() => moveSection(sec.id, -1)}
                      aria-label={`Move ${sec.label} up`}
                      className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-white/[0.08] disabled:opacity-25"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={isHome || index >= sortedSections.length - 1}
                      onClick={() => moveSection(sec.id, 1)}
                      aria-label={`Move ${sec.label} down`}
                      className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-white/[0.08] disabled:opacity-25"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={isHome}
                      onClick={() => toggleVisibility(sec.id)}
                      aria-label={
                        sec.visible
                          ? `Hide ${sec.label} section`
                          : `Show ${sec.label} section`
                      }
                      className={`rounded-md p-1 transition-colors disabled:opacity-25 ${
                        sec.visible
                          ? "text-[var(--accent-primary)] hover:bg-white/[0.08]"
                          : "text-[var(--text-muted)] hover:bg-white/[0.08]"
                      }`}
                    >
                      {sec.visible ? (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </GlassPanel>

        <GlassPanel accent="cyan" className="p-5">
          <div className="mb-4 flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <p className="font-mono text-[10px] tracking-wider text-[var(--accent-secondary)] uppercase">
                Editing Section
              </p>
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                {selectedMeta.label}
              </h3>
            </div>
            {!selectedMeta.visible && (
              <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[10px] text-amber-200">
                HIDDEN
              </span>
            )}
          </div>

          <div className="max-h-[620px] overflow-y-auto pr-1">
            <SectionEditorPanel
              sectionId={selectedSection}
              content={content}
              onUpdate={onUpdate}
              onRequestDelete={onRequestDelete}
            />
          </div>
        </GlassPanel>
      </div>

      {/* Right Column: Live Interactive Preview */}
      <GlassPanel accent="green" className="flex min-w-0 flex-col overflow-hidden xl:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-black/40 px-4 py-3">
          <p className="font-mono text-xs text-[var(--accent-primary)]">
            LIVE PREVIEW // Click any section to edit
          </p>

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-black/50 p-1 font-mono text-[11px]">
            {(
              [
                { id: "desktop", label: "Desktop", icon: Monitor },
                { id: "tablet", label: "Tablet", icon: Tablet },
                { id: "mobile", label: "Mobile", icon: Smartphone },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = viewport === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewport(item.id)}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors ${
                    active
                      ? "bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="max-h-[75dvh] overflow-auto bg-[#030506] p-3 sm:max-h-[960px] sm:p-4">
          <div
            className={`${viewportWidthMap[viewport]} overflow-hidden rounded-xl border border-white/10 shadow-2xl transition-all duration-200`}
          >
            <PortfolioView
              content={content}
              theme={theme}
              animation={animation}
              selectedSectionId={selectedSection}
              onSelectSection={setSelectedSection}
            />
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
