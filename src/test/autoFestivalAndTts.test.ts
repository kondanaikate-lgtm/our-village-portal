import { describe, expect, it } from "vitest";
import {
  htmlToPlainSpeechText,
  selectThaiVoiceFromList,
} from "@/lib/speech";
import {
  getFestivalScheduleForYear,
  resolveAutoFestivalTheme,
} from "@/lib/festivalCalendar";

describe("TTS Thai cleaning & strict Thai voice selection", () => {
  it("strips emojis, hashtags, and HTML tags from real village news content", () => {
    const html =
      "<p>📢 <strong>ประชาสัมพันธ์ตรวจสุขภาพ</strong></p><p>📅 วันอังคารที่ 24 พฤศจิกายน 2569 เวลา 09.00 น.</p><p><a href='https://fb.com'>#ทีมงานผู้ใหญ่บ้านหมู่2</a></p>";
    const clean = htmlToPlainSpeechText("ตรวจสุขภาพ", html);

    expect(clean).toContain("ประชาสัมพันธ์ตรวจสุขภาพ");
    expect(clean).toContain("นาฬิกา");
    expect(clean).not.toContain("📢");
    expect(clean).not.toContain("📅");
    expect(clean).not.toContain("#ทีมงาน");
  });

  it("never falls back to an English voice (which only reads numbers)", () => {
    const englishOnly = [
      { name: "Microsoft David - English (United States)", lang: "en-US", localService: true },
      { name: "Google US English", lang: "en-US", localService: false },
    ] as unknown as SpeechSynthesisVoice[];

    expect(selectThaiVoiceFromList(englishOnly)).toBeNull();
  });

  it("picks Online/Natural Thai voice when available", () => {
    const mixed = [
      { name: "Microsoft David", lang: "en-US", localService: true },
      { name: "Microsoft Premwadee Online (Natural) - Thai (Thailand)", lang: "th-TH", localService: false },
    ] as unknown as SpeechSynthesisVoice[];

    const picked = selectThaiVoiceFromList(mixed);
    expect(picked?.lang).toBe("th-TH");
    expect(picked?.name).toContain("Premwadee");
  });
});

describe("auto-festival calendar scheduler", () => {
  it("activates Songkran exactly leadDays (5 days) before April 13", () => {
    const fiveDaysBefore = resolveAutoFestivalTheme(new Date(2026, 3, 8), 5);
    expect(fiveDaysBefore.active?.preset).toBe("songkran");
    expect(fiveDaysBefore.active?.daysUntilStart).toBe(5);

    const sixDaysBefore = resolveAutoFestivalTheme(new Date(2026, 3, 7), 5);
    expect(sixDaysBefore.active).toBeNull();
    expect(sixDaysBefore.upcoming.preset).toBe("songkran");
    expect(sixDaysBefore.upcoming.daysUntilStart).toBe(6);
  });

  it("activates Loy Krathong 2026 (Nov 24) 5 days in advance", () => {
    const match = resolveAutoFestivalTheme(new Date(2026, 10, 19), 5);
    expect(match.active?.preset).toBe("loy-krathong");
  });

  it("activates Mother's Day (Aug 12) and Father's Day (Dec 5) within leadDays", () => {
    expect(resolveAutoFestivalTheme(new Date(2026, 7, 7), 5).active?.preset).toBe("mother-day");
    expect(resolveAutoFestivalTheme(new Date(2026, 10, 30), 5).active?.preset).toBe("royal-yellow");
  });

  it("activates New Year/Christmas across Dec 20 through Jan 3 with leadDays=5", () => {
    expect(resolveAutoFestivalTheme(new Date(2026, 11, 20), 5).active?.preset).toBe("new-year");
    expect(resolveAutoFestivalTheme(new Date(2027, 0, 2), 5).active?.preset).toBe("new-year");
    expect(resolveAutoFestivalTheme(new Date(2027, 0, 5), 5).active).toBeNull();
  });

  it("returns full annual schedule list for Admin display", () => {
    const list = getFestivalScheduleForYear(2026);
    expect(list.length).toBeGreaterThanOrEqual(6);
  });
});
