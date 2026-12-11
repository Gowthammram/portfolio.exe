import { NextResponse } from "next/server";
import { discardDraftToPublished } from "@/lib/content/repository";
import { verifyAdminSession } from "@/lib/supabase/admin";

export async function POST() {
  const auth = await verifyAdminSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  try {
    const restored = await discardDraftToPublished(auth.supabase);
    return NextResponse.json({ ok: true, data: restored });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to discard draft changes.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
