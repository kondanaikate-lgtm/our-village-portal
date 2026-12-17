import { describe, expect, it } from "vitest";
import { splitTextForSpeech } from "@/lib/speech";
import {
  DEFAULT_THEME_CONFIG,
  EFFECT_STYLE_LIST,
  resolveEffectiveEffect,
} from "@/config/themes";

describe("splitTextForSpeech (Chrome/Android long-utterance fix)", () => {
  it("splits long Thai news text into chunks under maxLen without losing content", () => {
    const longThai =
      "ประกาศหมู่บ้านแซร์ออ หมู่ที่ 2 เรื่องการประชุมประจำเดือน. ขอเชิญพี่น้องชาวบ้านทุกครัวเรือนเข้าร่วมประชุมเพื่อรับฟังข่าวสารสำคัญ แนวทางการพัฒนาหมู่บ้าน โครงการซ่อมแซมถนน ไฟฟ้าส่องสว่าง และกิจกรรมวันสำคัญประจำเดือนนี้โดยพร้อมเพรียงกัน ณ ศาลาประชาคมหมู่บ้าน เวลา 09.00 น. เป็นต้นไป";

    const chunks = splitTextForSpeech(longThai, 110);
    expect(chunks.length).toBeGreaterThanOrEqual(3);
    chunks.forEach((c) => {
      expect(c.length).toBeGreaterThan(0);
      expect(c.length).toBeLessThanOrEqual(120);
    });
    expect(chunks.join(" ")).toContain("ศาลาประชาคมหมู่บ้าน");
  });

  it("returns empty array for empty text", () => {
    expect(splitTextForSpeech("   ")).toEqual([]);
  });
});

describe("expanded festival effects, placement, frames & ticker config", () => {
  it("offers at least 12 selectable festive effects", () => {
    expect(EFFECT_STYLE_LIST.length).toBeGreaterThanOrEqual(12);
  });

  it("defaults to behind-content placement and festive frame enabled", () => {
    expect(DEFAULT_THEME_CONFIG.effectPlacement).toBe("behind-content");
    expect(DEFAULT_THEME_CONFIG.showFestiveFrame).toBe(true);
    expect(DEFAULT_THEME_CONFIG.tickerSpeed).toBe("normal");
    expect(resolveEffectiveEffect({ ...DEFAULT_THEME_CONFIG, effectStyle: "fireworks" })).toBe(
      "fireworks",
    );
  });
});
