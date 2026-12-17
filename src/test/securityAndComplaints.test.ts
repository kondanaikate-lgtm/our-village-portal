import { describe, expect, it } from "vitest";
import { sanitizeRichHtml } from "@/lib/sanitizeHtml";
import {
  formatComplaintStatus,
  generateTrackingCode,
  normalizeTrackingCode,
} from "@/lib/complaintTracking";

describe("sanitizeRichHtml", () => {
  it("strips dangerous script tags and inline event handlers while keeping safe formatting", () => {
    const dirty =
      '<p>ประกาศหมู่บ้าน <strong>แซร์ออ ม.2</strong></p><script>alert("xss")</script><img src="https://example.com/a.jpg" onerror="alert(1)" /><a href="javascript:alert(2)">bad</a>';
    const clean = sanitizeRichHtml(dirty);

    expect(clean).toContain("ประกาศหมู่บ้าน");
    expect(clean).toContain("<strong>แซร์ออ ม.2</strong>");
    expect(clean).not.toContain("<script");
    expect(clean).not.toContain("onerror");
    expect(clean).not.toContain("javascript:");
  });

  it("returns empty string for null or undefined input", () => {
    expect(sanitizeRichHtml(null)).toBe("");
    expect(sanitizeRichHtml(undefined)).toBe("");
  });
});

describe("complaintTracking helpers", () => {
  it("generates a readable uppercase MU2 tracking code with Thai Buddhist year", () => {
    const code = generateTrackingCode(new Date("2026-06-15T10:00:00Z"));
    expect(code).toMatch(/^MU2-2569-[A-Z0-9]{6}$/);
  });

  it("normalizes user-typed tracking codes (trims spaces and uppercases)", () => {
    expect(normalizeTrackingCode("  mu2-2569-ab12cd  ")).toBe("MU2-2569-AB12CD");
    expect(normalizeTrackingCode("mu2 2569 ab12cd")).toBe("MU2-2569-AB12CD");
  });

  it("maps complaint statuses to Thai labels and step indexes", () => {
    expect(formatComplaintStatus("pending").label).toBe("รับเรื่องแล้ว / รอดำเนินการ");
    expect(formatComplaintStatus("in_progress").step).toBe(2);
    expect(formatComplaintStatus("resolved").step).toBe(3);
    expect(formatComplaintStatus("rejected").label).toContain("ยกเลิก");
  });
});
