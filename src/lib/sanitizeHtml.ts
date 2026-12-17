import DOMPurify from "dompurify";

/**
 * Sanitizes rich HTML content stored in Supabase (e.g., Tiptap news articles, contact details,
 * footer text) before rendering via dangerouslySetInnerHTML.
 */
export function sanitizeRichHtml(html: string | null | undefined): string {
  if (!html || typeof html !== "string") return "";
  return DOMPurify.sanitize(html, {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["script", "style", "iframe", "object", "embed", "form"],
    FORBID_ATTR: ["onerror", "onload", "onclick", "onmouseover", "onfocus"],
  });
}
