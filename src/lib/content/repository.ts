import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PORTFOLIO_CONTENT } from "@/lib/content/defaults";
import {
  DEFAULT_THEME_SETTINGS,
  type LoadedPortfolioPayload,
  type ThemeSettings,
} from "@/lib/content/theme";
import { DEFAULT_ANIMATION_SETTINGS } from "@/lib/motion/config";
import { createPublicSupabaseClient } from "@/lib/supabase/server";
import type { AnimationSettings } from "@/types/motion";
import type { PortfolioContent, SectionConfig } from "@/types/portfolio";

export { DEFAULT_THEME_SETTINGS, type LoadedPortfolioPayload, type ThemeSettings };

type Stage = "draft" | "published";

/**
 * Shared stage-aware loader reading either `published` rows (public)
 * or `draft` rows (authenticated admin only, enforced by RLS).
 */
async function loadPortfolioByStage(
  supabase: SupabaseClient,
  stage: Stage
): Promise<LoadedPortfolioPayload | null> {
  const [
    profileRes,
    skillsRes,
    projectsRes,
    experienceRes,
    educationRes,
    achievementsRes,
    contactsRes,
    settingsRes,
    revRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("stage", stage)
      .eq("id", "primary")
      .maybeSingle(),
    supabase
      .from("skills")
      .select("*")
      .eq("stage", stage)
      .order("sort_order", { ascending: true }),
    supabase
      .from("projects")
      .select("*")
      .eq("stage", stage)
      .order("sort_order", { ascending: true }),
    supabase
      .from("experience")
      .select("*")
      .eq("stage", stage)
      .order("sort_order", { ascending: true }),
    supabase
      .from("education")
      .select("*")
      .eq("stage", stage)
      .order("sort_order", { ascending: true }),
    supabase
      .from("achievements")
      .select("*")
      .eq("stage", stage)
      .order("sort_order", { ascending: true }),
    supabase
      .from("social_links")
      .select("*")
      .eq("stage", stage)
      .order("sort_order", { ascending: true }),
    supabase
      .from("website_settings")
      .select("*")
      .eq("stage", stage)
      .eq("id", "default")
      .maybeSingle(),
    supabase
      .from("published_content")
      .select("version, published_at")
      .eq("stage", "published")
      .maybeSingle(),
  ]);

  if (profileRes.error) {
    throw new Error(profileRes.error.message);
  }

  if (!profileRes.data) {
    return null;
  }

  const p = profileRes.data;
  const settingsRow = settingsRes.data;

  const content: PortfolioContent = {
    sections:
      Array.isArray(settingsRow?.sections) && settingsRow.sections.length > 0
        ? (settingsRow.sections as SectionConfig[])
        : DEFAULT_PORTFOLIO_CONTENT.sections,
    profile: {
      fullName: p.full_name,
      brandName: p.brand_name,
      headline: p.headline,
      institution: p.institution,
      shortIntro: p.short_intro,
      focusDomains: Array.isArray(p.focus_domains)
        ? (p.focus_domains as string[])
        : DEFAULT_PORTFOLIO_CONTENT.profile.focusDomains,
      portraitImageUrl: p.portrait_image_url ?? null,
    },
    about:
      Array.isArray(p.about_blocks) && p.about_blocks.length > 0
        ? p.about_blocks
        : DEFAULT_PORTFOLIO_CONTENT.about,
    skills:
      skillsRes.data && skillsRes.data.length > 0
        ? skillsRes.data.map((row) => ({
            id: row.id,
            category: row.category,
            summary: row.summary,
            skills: Array.isArray(row.items) ? (row.items as string[]) : [],
          }))
        : DEFAULT_PORTFOLIO_CONTENT.skills,
    projects:
      projectsRes.data !== null
        ? projectsRes.data.map((row) => ({
            id: row.id,
            name: row.name,
            description: row.description,
            technologies: Array.isArray(row.technologies)
              ? (row.technologies as string[])
              : [],
            imageUrl: row.image_url ?? null,
            githubUrl: row.github_url ?? null,
            liveDemoUrl: row.live_demo_url ?? null,
            status: row.status,
            isPlaceholder: Boolean(row.is_placeholder),
          }))
        : DEFAULT_PORTFOLIO_CONTENT.projects,
    experience:
      experienceRes.data !== null
        ? experienceRes.data.map((row) => ({
            id: row.id,
            type: row.type,
            title: row.title,
            organization: row.organization,
            period: row.period,
            description: row.description,
            isPlaceholder: Boolean(row.is_placeholder),
          }))
        : DEFAULT_PORTFOLIO_CONTENT.experience,
    education:
      educationRes.data !== null
        ? educationRes.data.map((row) => ({
            id: row.id,
            degree: row.degree,
            institution: row.institution,
            period: row.period,
            details: row.details,
            highlights: Array.isArray(row.highlights)
              ? (row.highlights as string[])
              : [],
          }))
        : DEFAULT_PORTFOLIO_CONTENT.education,
    achievements:
      achievementsRes.data !== null
        ? achievementsRes.data.map((row) => ({
            id: row.id,
            category: row.category,
            title: row.title,
            issuer: row.issuer,
            date: row.date_label,
            description: row.description,
            credentialUrl: row.credential_url ?? null,
            isPlaceholder: Boolean(row.is_placeholder),
          }))
        : DEFAULT_PORTFOLIO_CONTENT.achievements,
    contacts:
      contactsRes.data !== null
        ? contactsRes.data.map((row) => ({
            id: row.id,
            platform: row.platform,
            label: row.label,
            value: row.value,
            href: row.href ?? null,
            isPlaceholder: Boolean(row.is_placeholder),
          }))
        : DEFAULT_PORTFOLIO_CONTENT.contacts,
  };

  const theme: ThemeSettings = {
    ...DEFAULT_THEME_SETTINGS,
    ...(settingsRow?.theme_config ?? {}),
  };

  const animation: AnimationSettings = {
    ...DEFAULT_ANIMATION_SETTINGS,
    ...(settingsRow?.animation_config ?? {}),
    features: {
      ...DEFAULT_ANIMATION_SETTINGS.features,
      ...(settingsRow?.animation_config?.features ?? {}),
    },
  };

  return {
    content,
    theme,
    animation,
    source: "supabase",
    publishedVersion: revRes.data?.version ?? 1,
    lastPublishedAt: revRes.data?.published_at ?? null,
  };
}

/**
 * Fetches published portfolio content from Supabase when configured.
 * Row Level Security restricts public queries exclusively to `stage = 'published'`.
 */
export async function getPublishedPortfolioContent(): Promise<LoadedPortfolioPayload> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return {
      content: DEFAULT_PORTFOLIO_CONTENT,
      theme: DEFAULT_THEME_SETTINGS,
      animation: DEFAULT_ANIMATION_SETTINGS,
      source: "local-fallback",
    };
  }

  try {
    const loaded = await loadPortfolioByStage(supabase, "published");
    if (loaded) return loaded;
  } catch {
    // Fall back safely when DB isn't seeded yet
  }

  return {
    content: DEFAULT_PORTFOLIO_CONTENT,
    theme: DEFAULT_THEME_SETTINGS,
    animation: DEFAULT_ANIMATION_SETTINGS,
    source: "local-fallback",
  };
}

/**
 * Loads `stage = 'draft'` content for the authenticated Admin Dashboard & Draft Preview.
 */
export async function getDraftPortfolioContent(
  supabase: SupabaseClient
): Promise<LoadedPortfolioPayload> {
  try {
    const loaded = await loadPortfolioByStage(supabase, "draft");
    if (loaded) return loaded;
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load draft from Supabase.";
    console.error("[repository] getDraftPortfolioContent error:", message);
    return {
      content: DEFAULT_PORTFOLIO_CONTENT,
      theme: DEFAULT_THEME_SETTINGS,
      animation: DEFAULT_ANIMATION_SETTINGS,
      source: "local-fallback",
      loadError: `Database read error (${message}). Ensure supabase/migrations/003_table_grants.sql has been run in Supabase SQL Editor.`,
    };
  }

  return {
    content: DEFAULT_PORTFOLIO_CONTENT,
    theme: DEFAULT_THEME_SETTINGS,
    animation: DEFAULT_ANIMATION_SETTINGS,
    source: "local-fallback",
  };
}

/**
 * Persists validated portfolio content to the specified stage (`'draft'` or `'published'`).
 */
async function savePortfolioContentByStage(
  supabase: SupabaseClient,
  stage: Stage,
  payload: {
    content: PortfolioContent;
    theme?: ThemeSettings;
    animation?: AnimationSettings;
  }
): Promise<void> {
  const { content, theme, animation } = payload;

  const { error: profileErr } = await supabase.from("profiles").upsert(
    {
      id: "primary",
      stage,
      full_name: content.profile.fullName,
      brand_name: content.profile.brandName,
      headline: content.profile.headline,
      institution: content.profile.institution,
      short_intro: content.profile.shortIntro,
      focus_domains: content.profile.focusDomains,
      portrait_image_url: content.profile.portraitImageUrl,
      about_blocks: content.about,
    },
    { onConflict: "id,stage" }
  );
  if (profileErr) throw new Error(profileErr.message);

  // Replace ordered collection tables in the target stage cleanly
  const replaceStageRows = async (
    table: string,
    rows: Record<string, unknown>[]
  ) => {
    const { error: delErr } = await supabase
      .from(table)
      .delete()
      .eq("stage", stage);
    if (delErr) throw new Error(delErr.message);
    if (rows.length > 0) {
      const { error: insErr } = await supabase.from(table).insert(rows);
      if (insErr) throw new Error(insErr.message);
    }
  };

  await replaceStageRows(
    "skills",
    content.skills.map((s, idx) => ({
      id: s.id,
      stage,
      category: s.category,
      summary: s.summary,
      items: s.skills,
      sort_order: idx + 1,
    }))
  );

  await replaceStageRows(
    "projects",
    content.projects.map((p, idx) => ({
      id: p.id,
      stage,
      name: p.name,
      description: p.description,
      technologies: p.technologies,
      image_url: p.imageUrl,
      github_url: p.githubUrl,
      live_demo_url: p.liveDemoUrl,
      status: p.status,
      is_placeholder: Boolean(p.isPlaceholder),
      sort_order: idx + 1,
    }))
  );

  await replaceStageRows(
    "experience",
    content.experience.map((e, idx) => ({
      id: e.id,
      stage,
      type: e.type,
      title: e.title,
      organization: e.organization,
      period: e.period,
      description: e.description,
      is_placeholder: Boolean(e.isPlaceholder),
      sort_order: idx + 1,
    }))
  );

  await replaceStageRows(
    "education",
    content.education.map((ed, idx) => ({
      id: ed.id,
      stage,
      degree: ed.degree,
      institution: ed.institution,
      period: ed.period,
      details: ed.details,
      highlights: ed.highlights,
      sort_order: idx + 1,
    }))
  );

  await replaceStageRows(
    "achievements",
    content.achievements.map((a, idx) => ({
      id: a.id,
      stage,
      category: a.category,
      title: a.title,
      issuer: a.issuer,
      date_label: a.date,
      description: a.description,
      credential_url: a.credentialUrl,
      is_placeholder: Boolean(a.isPlaceholder),
      sort_order: idx + 1,
    }))
  );

  await replaceStageRows(
    "social_links",
    content.contacts.map((c, idx) => ({
      id: c.id,
      stage,
      platform: c.platform,
      label: c.label,
      value: c.value,
      href: c.href,
      is_placeholder: Boolean(c.isPlaceholder),
      sort_order: idx + 1,
    }))
  );

  const { error: settingsErr } = await supabase
    .from("website_settings")
    .upsert(
      {
        id: "default",
        stage,
        sections: content.sections,
        theme_config: theme ?? DEFAULT_THEME_SETTINGS,
        animation_config: animation ?? DEFAULT_ANIMATION_SETTINGS,
      },
      { onConflict: "id,stage" }
    );
  if (settingsErr) throw new Error(settingsErr.message);
}

/**
 * Persists validated draft changes to PostgreSQL `stage = 'draft'` rows only.
 * Public visitors continue seeing `stage = 'published'` until Publish is executed.
 */
export async function saveDraftPortfolioContent(
  supabase: SupabaseClient,
  payload: {
    content: PortfolioContent;
    theme?: ThemeSettings;
    animation?: AnimationSettings;
  }
): Promise<void> {
  await savePortfolioContentByStage(supabase, "draft", payload);
}

/**
 * Fallback publish helper using RLS-authorized admin queries when the
 * `publish_draft_to_live` SQL RPC is missing or unavailable.
 */
export async function publishDraftToLive(
  supabase: SupabaseClient,
  userId: string
): Promise<void> {
  const draft = await loadPortfolioByStage(supabase, "draft");
  if (!draft) {
    throw new Error("No draft content found to publish. Save your draft first.");
  }

  await savePortfolioContentByStage(supabase, "published", {
    content: draft.content,
    theme: draft.theme,
    animation: draft.animation,
  });

  const { data: existingRev } = await supabase
    .from("published_content")
    .select("version")
    .eq("stage", "published")
    .maybeSingle();

  const nextVersion = (existingRev?.version ?? 0) + 1;
  const { error: revErr } = await supabase.from("published_content").upsert(
    {
      stage: "published",
      version: nextVersion,
      published_at: new Date().toISOString(),
      updated_by: userId,
    },
    { onConflict: "stage" }
  );
  if (revErr) throw new Error(revErr.message);
}

/**
 * Discards uncommitted draft changes by copying current `published` content back into `draft`.
 */
export async function discardDraftToPublished(
  supabase: SupabaseClient
): Promise<LoadedPortfolioPayload> {
  const published = await loadPortfolioByStage(supabase, "published");
  if (!published) {
    throw new Error("No published snapshot found to restore from.");
  }

  await saveDraftPortfolioContent(supabase, {
    content: published.content,
    theme: published.theme,
    animation: published.animation,
  });

  return published;
}
