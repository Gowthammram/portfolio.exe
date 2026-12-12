"use client";

import { useEffect, useState } from "react";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import type { ThemeSettings } from "@/lib/content/theme";
import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent, SectionKey } from "@/types/portfolio";

export interface EmbeddedPreviewSyncMessage {
  type: "gowtham-preview-sync";
  content: PortfolioContent;
  theme: ThemeSettings;
  animation: AnimationSettings;
  selectedSectionId?: SectionKey | null;
}

export interface EmbeddedPreviewScrollMessage {
  type: "gowtham-scroll-to-section";
  sectionId: SectionKey;
}

interface EmbeddedPreviewBridgeProps {
  initialContent: PortfolioContent;
  initialTheme: ThemeSettings;
  initialAnimation: AnimationSettings;
  selectable?: boolean;
}

/**
 * Runs inside /admin/preview?embedded=1 iframe so Mode A and Mode B render with
 * real responsive media queries, isolated scroll/ScrollReveal, and live draft state.
 */
export function EmbeddedPreviewBridge({
  initialContent,
  initialTheme,
  initialAnimation,
  selectable = false,
}: EmbeddedPreviewBridgeProps) {
  const [content, setContent] = useState<PortfolioContent>(initialContent);
  const [theme, setTheme] = useState<ThemeSettings>(initialTheme);
  const [animation, setAnimation] = useState<AnimationSettings>(initialAnimation);
  const [selectedSectionId, setSelectedSectionId] = useState<SectionKey | null>(
    selectable ? "home" : null
  );

  useEffect(() => {
    const origin = window.location.origin;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== origin) return;
      const data = event.data as
        | EmbeddedPreviewSyncMessage
        | EmbeddedPreviewScrollMessage
        | undefined;
      if (!data || typeof data !== "object") return;

      if (data.type === "gowtham-preview-sync") {
        setContent(data.content);
        setTheme(data.theme);
        setAnimation(data.animation);
        if (selectable && data.selectedSectionId !== undefined) {
          setSelectedSectionId(data.selectedSectionId);
        }
      } else if (data.type === "gowtham-scroll-to-section") {
        const el = document.getElementById(`preview-wrapper-${data.sectionId}`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    window.addEventListener("message", handleMessage);
    window.parent.postMessage({ type: "gowtham-preview-ready" }, origin);

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [selectable]);

  const handleSelectSection = selectable
    ? (sectionId: SectionKey) => {
        setSelectedSectionId(sectionId);
        window.parent.postMessage(
          { type: "gowtham-select-section", sectionId },
          window.location.origin
        );
      }
    : undefined;

  return (
    <PortfolioView
      content={content}
      theme={theme}
      animation={animation}
      selectedSectionId={selectedSectionId}
      onSelectSection={handleSelectSection}
    />
  );
}
