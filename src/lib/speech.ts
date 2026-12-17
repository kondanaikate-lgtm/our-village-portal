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
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/(\.\s*){2,}/g, ". ")
    .trim();

  if (!withBreaks) return cleanTitle;
  return cleanTitle ? `${cleanTitle}. ${withBreaks}` : withBreaks;
}

/**
 * Splits long Thai/mixed text into <= maxLen character chunks so Chrome/Edge/Android
 * speechSynthesis never silently drops or truncates long articles.
 */
export function splitTextForSpeech(text: string, maxLen = 150): string[] {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const rawSentences = normalized
    .split(/(?<=[.!?。\n])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const sentence of rawSentences) {
    if (sentence.length <= maxLen) {
      const prev = chunks[chunks.length - 1];
      if (prev && prev.length + 1 + sentence.length <= maxLen) {
        chunks[chunks.length - 1] = `${prev} ${sentence}`;
      } else {
        chunks.push(sentence);
      }
      continue;
    }

    // Split long Thai sentences by spaces first, then hard-slice if a single run exceeds maxLen
    const words = sentence.split(" ").filter(Boolean);
    let current = "";
    for (const word of words) {
      if (word.length > maxLen) {
        if (current) {
          chunks.push(current);
          current = "";
        }
        for (let i = 0; i < word.length; i += maxLen) {
          chunks.push(word.slice(i, i + maxLen));
        }
        continue;
      }

      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxLen) {
        current = `${current} ${word}`;
      } else {
        chunks.push(current);
        current = word;
      }
    }
    if (current) chunks.push(current);
  }

  return chunks;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined"
  );
}

export function pickThaiVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => v.lang.toLowerCase() === "th-th" && v.localService) ??
    voices.find((v) => v.lang.toLowerCase() === "th-th") ??
    voices.find((v) => v.lang.toLowerCase().startsWith("th")) ??
    null
  );
}
