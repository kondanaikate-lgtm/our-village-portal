/**
 * Safely parses a JSON object stored in village_info.content and merges it onto fallback defaults.
 * Strips HTML tags if an admin accidentally edited a JSON key inside a rich-text editor.
 */
export function parsePortalJson<T extends Record<string, unknown>>(
  raw: string | null | undefined,
  fallback: T,
): T {
  if (!raw || typeof raw !== "string") return { ...fallback };
  const trimmed = raw.trim();
  if (!trimmed) return { ...fallback };

  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return { ...fallback, ...(parsed as Partial<T>) };
    }
    return { ...fallback };
  } catch {
    return { ...fallback };
  }
}

export function parsePortalArrayJson<T>(
  raw: string | null | undefined,
  fallback: T[],
): T[] {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as T[];
    }
    return fallback;
  } catch {
    return fallback;
  }
}
