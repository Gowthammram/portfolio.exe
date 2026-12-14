import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { publishDraftToLive } from "@/lib/content/repository";
import { verifyAdminSession } from "@/lib/supabase/admin";

function isMissingRpcError(error: { code?: string; message?: string }): boolean {
  const msg = (error.message ?? "").toLowerCase();
  return (
    error.code === "PGRST202" ||
    error.code === "42883" ||
    msg.includes("could not find the function") ||
    msg.includes("does not exist")
  );
}

export async function POST() {
  try {
    const auth = await verifyAdminSession();
    if (!auth.ok) {
      return NextResponse.json({ error: auth.message }, { status: auth.status });
    }

    const { error } = await auth.supabase.rpc("publish_draft_to_live");
    if (error) {
      if (isMissingRpcError(error)) {
        await publishDraftToLive(auth.supabase, auth.user.id);
      } else {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
    }

    try {
      revalidatePath("/");
    } catch (revalErr) {
      console.warn("[publish] revalidatePath('/') failed:", revalErr);
    }

    return NextResponse.json({
      ok: true,
      publishedAt: new Date().toISOString(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to publish changes.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
