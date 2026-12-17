/**
 * Strips HTML markup, emojis, hashtags, and raw URLs from rich news content
 * and returns clean spoken Thai text for Web Speech API.
 */
export function htmlToPlainSpeechText(title: string, html: string | null | undefined): string {
  const cleanTitle = cleanSpokenThai(title ?? "");
  if (!html || !html.trim()) return cleanTitle;

  const stripped = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, ". ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");

  const cleanBody = cleanSpokenThai(stripped);
  if (!cleanBody) return cleanTitle;
  // Avoid repeating title if the body already begins with the exact same sentence
  if (cleanTitle && cleanBody.startsWith(cleanTitle)) return cleanBody;
  return cleanTitle ? `${cleanTitle}. ${cleanBody}` : cleanBody;
}

function cleanSpokenThai(input: string): string {
  return input
    // Remove URLs
    .replace(/https?:\/\/\S+/gi, " ")
    // Remove social hashtags (e.g. #ทีมงานผู้ใหญ่บ้านหมู่2)
    .replace(/#[^\s.,!?]+/gu, " ")
    // Remove emojis & pictographs so TTS never reads emoji names or stalls
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, " ")
    // Make common Thai time/abbreviations natural for Thai TTS
    .replace(/(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})\s*น\./g, "$1 นาฬิกา $2 นาที ถึง $3 นาฬิกา $4 นาที")
    .replace(/(\d{1,2})[.:](\d{2})\s*น\./g, "$1 นาฬิกา $2 นาที")
    .replace(/\s+น\./g, " นาฬิกา")
    .replace(/รพ\.สต\./g, "โรงพยาบาลส่งเสริมสุขภาพตำบล ")
    .replace(/ม\.2\b/g, "หมู่ที่ 2")
    .replace(/ต\./g, "ตำบล")
    .replace(/อ\./g, "อำเภอ")
    .replace(/จ\./g, "จังหวัด")
    .replace(/\s+/g, " ")
    .replace(/(\.\s*){2,}/g, ". ")
    .trim();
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

const THAI_VOICE_NAME_HINT = /thai|ไทย|premwadee|niwat|achara|pattara|kanya|narisa/i;

export function isThaiVoice(voice: SpeechSynthesisVoice): boolean {
  const lang = (voice.lang ?? "").toLowerCase();
  if (lang === "th" || lang.startsWith("th-") || lang.startsWith("th_")) return true;
  return THAI_VOICE_NAME_HINT.test(voice.name ?? "");
}

/**
 * Strictly selects a genuine Thai voice (preferring Natural/Online Thai voices, then any Thai voice).
 * NEVER falls back to an English voice (which would skip Thai characters and read only numbers).
 */
export function selectThaiVoiceFromList(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  const thaiVoices = voices.filter(isThaiVoice);
  if (thaiVoices.length === 0) return null;

  return (
    thaiVoices.find((v) => /natural|online|google/i.test(v.name)) ??
    thaiVoices.find((v) => v.lang.toLowerCase() === "th-th") ??
    thaiVoices[0]
  );
}

export function getThaiVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  return window.speechSynthesis.getVoices().filter(isThaiVoice);
}

export function pickThaiVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  return selectThaiVoiceFromList(window.speechSynthesis.getVoices());
}

/**
 * Waits briefly for browser speechSynthesis voices to hydrate asynchronously (common in Chrome/Edge).
 */
export function waitForVoices(timeoutMs = 800): Promise<SpeechSynthesisVoice[]> {
  if (!isSpeechSupported()) return Promise.resolve([]);
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return Promise.resolve(existing);

  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener?.("voiceschanged", done);
      resolve(synth.getVoices());
    };
    synth.addEventListener?.("voiceschanged", done);
    window.setTimeout(done, timeoutMs);
  });
}
