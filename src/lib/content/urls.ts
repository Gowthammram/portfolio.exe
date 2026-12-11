/**
 * Validates user-configured links before rendering <a> href attributes so
 * dangerous schemes such as `javascript:` or `data:` are never rendered.
 */
export function sanitizeSafeHref(
  rawUrl: string | null | undefined,
  options: { allowMailto?: boolean } = {}
): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (options.allowMailto && trimmed.toLowerCase().startsWith("mailto:")) {
    const emailPart = trimmed.slice(7).trim();
    return emailPart.includes("@") && !/\s/.test(emailPart) ? trimmed : null;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
