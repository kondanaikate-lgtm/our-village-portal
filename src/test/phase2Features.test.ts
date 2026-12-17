import { describe, expect, it } from "vitest";
import { htmlToPlainSpeechText } from "@/lib/speech";
import {
  DEFAULT_EMERGENCY_CONTACTS,
  DEFAULT_VILLAGE_STATS,
  normalizeEmergencyContacts,
  normalizeVillageStats,
} from "@/config/villageInfo";
import { formatComplaintLineMessage } from "@/lib/lineNotify";

describe("speech helper", () => {
  it("converts rich news HTML into clean spoken Thai text without tags or extra spaces", () => {
    const html =
      "<h2>ประกาศประชุมประจำเดือน</h2><p>ขอเชิญ&nbsp;พี่น้องชาวบ้าน <strong>แซร์ออ ม.2</strong></p><ul><li>เรื่องไฟฟ้า</li><li>เรื่องประปา</li></ul>";
    const text = htmlToPlainSpeechText("แจ้งประชุมหมู่บ้าน", html);

    expect(text).toContain("แจ้งประชุมหมู่บ้าน");
    expect(text).toContain("ประกาศประชุมประจำเดือน");
    expect(text).toContain("พี่น้องชาวบ้าน แซร์ออ หมู่ที่ 2");
    expect(text).not.toContain("<p>");
    expect(text).not.toContain("&nbsp;");
  });

  it("handles empty content gracefully", () => {
    expect(htmlToPlainSpeechText("หัวข้อข่าว", "")).toBe("หัวข้อข่าว");
  });
});

describe("village stats & emergency contacts config", () => {
  it("provides sensible defaults and falls back on invalid JSON", () => {
    expect(DEFAULT_VILLAGE_STATS.length).toBeGreaterThanOrEqual(4);
    expect(DEFAULT_EMERGENCY_CONTACTS.some((c) => c.phone === "1669")).toBe(true);
    expect(DEFAULT_EMERGENCY_CONTACTS.some((c) => c.phone === "191")).toBe(true);

    expect(normalizeVillageStats("{bad json")).toEqual(DEFAULT_VILLAGE_STATS);
    expect(normalizeEmergencyContacts(null)).toEqual(DEFAULT_EMERGENCY_CONTACTS);
  });

  it("parses valid custom JSON lists cleanly", () => {
    const customStats = JSON.stringify([
      { id: "s1", label: "จำนวนครัวเรือน", value: "250", unit: "ครัวเรือน", icon: "home" },
    ]);
    const parsed = normalizeVillageStats(customStats);
    expect(parsed).toHaveLength(1);
    expect(parsed[0].value).toBe("250");
  });
});

describe("LINE notification message builder", () => {
  it("formats a clear Thai summary with tracking code and category", () => {
    const msg = formatComplaintLineMessage({
      trackingCode: "MU2-2569-AB12CD",
      category: "สาธารณูปโภค (ถนน/ไฟฟ้า/น้ำประปา)",
      subject: "ไฟส่องสว่างซอย 2 ดับ",
      reporterName: "สมชาย",
      location: "หน้าศาลาหมู่บ้าน",
    });

    expect(msg).toContain("MU2-2569-AB12CD");
    expect(msg).toContain("ไฟส่องสว่างซอย 2 ดับ");
    expect(msg).toContain("หน้าศาลาหมู่บ้าน");
  });
});
