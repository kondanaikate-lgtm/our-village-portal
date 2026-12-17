/**
 * Strips HTML markup from rich news content and returns natural spoken Thai text
 * suitable for the Web Speech API (window.speechSynthesis).
 */
export function htmlToPlainSpeechText(title: string, html: string | null | undefined): string {
  const cleanTitle = (title ?? "").trim();
  if (!html || !html.trim()) return cleanTitle;

  const withBreaks = html
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, ". ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .replace(/(\.\s*){2,}/g, ". ")
    .trim();

  if (!withBreaks) return cleanTitle;
  return cleanTitle ? `${cleanTitle}. ${withBreaks}` : withBreaks;
}

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
}

export function pickThaiVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === "th-th") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("th")) ??
    null
  );
}
