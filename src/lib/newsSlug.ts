const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Safely decodes single- or double-encoded URL slug parameters (common when sharing Thai URLs
 * via LINE, Facebook Messenger, or mobile browsers) and normalizes Unicode (NFC).
 */
export function normalizeSlugParam(rawSlug: string | undefined): string {
  if (!rawSlug) return "";
  let current = rawSlug.trim();

  for (let pass = 0; pass < 2; pass++) {
    if (!current.includes("%")) break;
    try {
      const decoded = decodeURIComponent(current);
      if (decoded === current) break;
      current = decoded;
    } catch {
      break;
    }
  }

  return current.replace(/^\/+|\/+$/g, "").trim().normalize("NFC");
}

export function isUuidLike(value: string): boolean {
  return UUID_REGEX.test(value.trim());
}

export function buildNewsPath(slug: string): string {
  return `/news/${encodeURIComponent(slug.trim())}`;
}

export function buildNewsShareUrl(slug: string, origin?: string): string {
  const base =
    origin ?? (typeof window !== "undefined" ? window.location.origin : "");
  const cleanBase = base.replace(/\/+$/, "");
  return `${cleanBase}${buildNewsPath(slug)}`;
}
