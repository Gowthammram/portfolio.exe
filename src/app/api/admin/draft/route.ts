import { NextResponse } from "next/server";
import {
  getDraftPortfolioContent,
  saveDraftPortfolioContent,
} from "@/lib/content/repository";
import { portfolioDraftPayloadSchema } from "@/lib/content/validation";
import { verifyAdminSession } from "@/lib/supabase/admin";

export async function GET() {
  const auth = await verifyAdminSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  const draft = await getDraftPortfolioContent(auth.supabase);
  return NextResponse.json({ ok: true, data: draft });
}

export async function PUT(request: Request) {
  const auth = await verifyAdminSession();
  if (!auth.ok) {
    return NextResponse.json({ error: auth.message }, { status: auth.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = portfolioDraftPayloadSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const fieldPath = issue?.path?.length ? `${issue.path.join(".")}: ` : "";
    return NextResponse.json(
      {
        error: issue
          ? `${fieldPath}${issue.message}`
          : "Validation failed for draft payload.",
      },
      { status: 400 }
    );
  }

  try {
    await saveDraftPortfolioContent(auth.supabase, parsed.data);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to save draft changes.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
