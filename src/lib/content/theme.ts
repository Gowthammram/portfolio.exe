import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent } from "@/types/portfolio";

export interface ThemeSettings {
  primaryColor: string;
  secondaryColor: string;
  sectionSpacing: string;
  fontPreset: "space-grotesk" | "inter" | "jetbrains-mono";
  navStyle: "glass" | "solid" | "minimal";
  containerWidth: "compact" | "standard" | "wide";
  gridOpacity: number;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  primaryColor: "#00ff88",
  secondaryColor: "#00e5ff",
  sectionSpacing: "5.5rem",
  fontPreset: "space-grotesk",
  navStyle: "glass",
  containerWidth: "standard",
  gridOpacity: 0.6,
};

export interface LoadedPortfolioPayload {
  content: PortfolioContent;
  theme: ThemeSettings;
  animation: AnimationSettings;
  source: "supabase" | "local-fallback";
  publishedVersion?: number;
  lastPublishedAt?: string | null;
  loadError?: string;
}
