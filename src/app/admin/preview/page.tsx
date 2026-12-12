import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EmbeddedPreviewBridge } from "@/components/admin/EmbeddedPreviewBridge";
import { PortfolioView } from "@/components/portfolio/PortfolioView";
import { getDraftPortfolioContent } from "@/lib/content/repository";
import { requireAdminOrRedirect } from "@/lib/supabase/admin";

interface AdminDraftPreviewPageProps {
  searchParams: Promise<{ embedded?: string; selectable?: string }>;
}

async function AdminPreviewContent({
  searchParams,
}: AdminDraftPreviewPageProps) {
  const params = await searchParams;
  const { supabase } = await requireAdminOrRedirect();
  const { content, theme, animation } = await getDraftPortfolioContent(supabase);

  const isEmbedded = params.embedded === "1";
  const isSelectable = params.selectable === "1";

  if (isEmbedded) {
    return (
      <EmbeddedPreviewBridge
        initialContent={content}
        initialTheme={theme}
        initialAnimation={animation}
        selectable={isSelectable}
      />
    );
  }

  return (
    <div className="relative">
      <div className="sticky top-0 z-[60] flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/35 bg-amber-950/90 px-4 py-2.5 font-mono text-xs text-amber-100 backdrop-blur-md">
        <span>
          DRAFT PREVIEW MODE — Only visible to authenticated administrator
        </span>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 py-1 text-amber-100 hover:bg-amber-400/25"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Admin Console</span>
        </Link>
      </div>

      <PortfolioView content={content} theme={theme} animation={animation} />
    </div>
  );
}

export default function AdminDraftPreviewPage({
  searchParams,
}: AdminDraftPreviewPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[var(--bg-void)] font-mono text-xs text-[var(--text-muted)]">
          Loading draft preview...
        </div>
      }
    >
      <AdminPreviewContent searchParams={searchParams} />
    </Suspense>
  );
}
