"use client";

import { useEffect, useRef, useState } from "react";
import type {
  EmbeddedPreviewScrollMessage,
  EmbeddedPreviewSyncMessage,
} from "@/components/admin/EmbeddedPreviewBridge";
import type { ThemeSettings } from "@/lib/content/theme";
import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent, SectionKey } from "@/types/portfolio";

export type PreviewViewport = "desktop" | "tablet" | "mobile";

interface LivePreviewFrameProps {
  content: PortfolioContent;
  theme: ThemeSettings;
  animation: AnimationSettings;
  viewport?: PreviewViewport;
  selectable?: boolean;
  selectedSectionId?: SectionKey | null;
  scrollToSectionNonce?: number;
  onSelectSection?: (id: SectionKey) => void;
}

const viewportWidthMap: Record<PreviewViewport, string> = {
  desktop: "w-full",
  tablet: "mx-auto w-[768px] max-w-full",
  mobile: "mx-auto w-[390px] max-w-full",
};

/**
 * Shared live iframe preview for Mode A (Visual Editor) and Mode B (Advanced Settings).
 * Using an iframe guarantees real CSS responsive breakpoints, isolated ScrollReveal triggers,
 * and instant live updates via same-origin postMessage.
 */
export function LivePreviewFrame({
  content,
  theme,
  animation,
  viewport = "desktop",
  selectable = false,
  selectedSectionId = null,
  scrollToSectionNonce = 0,
  onSelectSection,
}: LivePreviewFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [iframeReady, setIframeReady] = useState(false);

  const src = selectable
    ? "/admin/preview?embedded=1&selectable=1"
    : "/admin/preview?embedded=1";

  useEffect(() => {
    const origin = window.location.origin;

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== origin) return;
      const data = event.data as
        | { type?: string; sectionId?: SectionKey }
        | undefined;
      if (!data || typeof data !== "object") return;

      if (data.type === "gowtham-preview-ready") {
        setIframeReady(true);
      } else if (
        data.type === "gowtham-select-section" &&
        data.sectionId &&
        onSelectSection
      ) {
        onSelectSection(data.sectionId);
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [onSelectSection]);

  useEffect(() => {
    if (!iframeReady) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;

    const message: EmbeddedPreviewSyncMessage = {
      type: "gowtham-preview-sync",
      content,
      theme,
      animation,
      selectedSectionId: selectable ? selectedSectionId : null,
    };
    win.postMessage(message, window.location.origin);
  }, [iframeReady, content, theme, animation, selectable, selectedSectionId]);

  useEffect(() => {
    if (!iframeReady || !selectedSectionId || scrollToSectionNonce === 0) return;
    const win = iframeRef.current?.contentWindow;
    if (!win) return;

    const message: EmbeddedPreviewScrollMessage = {
      type: "gowtham-scroll-to-section",
      sectionId: selectedSectionId,
    };
    win.postMessage(message, window.location.origin);
  }, [iframeReady, selectedSectionId, scrollToSectionNonce]);

  return (
    <div className="overflow-x-auto bg-[#030506] p-3 sm:p-4">
      <div
        className={`${viewportWidthMap[viewport]} overflow-hidden rounded-xl border border-white/10 bg-[#040607] shadow-2xl transition-all duration-200`}
      >
        <iframe
          ref={iframeRef}
          src={src}
          title="Live Portfolio Preview"
          className="block h-[68dvh] min-h-[520px] w-full border-0 sm:h-[760px]"
        />
      </div>
    </div>
  );
}
