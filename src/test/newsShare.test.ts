import { describe, expect, it, vi, afterEach } from "vitest";
import { buildNewsPath, buildNewsShareUrl, isUuidLike, normalizeSlugParam } from "@/lib/newsSlug";
import { buildSocialShareUrls, copyTextToClipboard } from "@/lib/share";

describe("newsSlug helpers", () => {
  it("preserves plain Thai slugs and trims whitespace and trailing slashes", () => {
    expect(normalizeSlugParam("  ประกาศประชุม-หมู่-2/ ")).toBe("ประกาศประชุม-หมู่-2");
  });

  it("decodes single-encoded Thai slugs safely", () => {
    const encoded = encodeURIComponent("ประกาศประชุมประจำเดือน");
    expect(normalizeSlugParam(encoded)).toBe("ประกาศประชุมประจำเดือน");
  });

  it("decodes double-encoded Thai slugs from chat apps like LINE/Facebook", () => {
    const doubleEncoded = encodeURIComponent(encodeURIComponent("ข่าวด่วน-บ้านแซร์ออ"));
    expect(normalizeSlugParam(doubleEncoded)).toBe("ข่าวด่วน-บ้านแซร์ออ");
  });

  it("does not throw on malformed percent-encoding", () => {
    expect(normalizeSlugParam("news-%ZZ-broken")).toBe("news-%ZZ-broken");
    expect(normalizeSlugParam(undefined)).toBe("");
  });

  it("detects UUID-like strings for fallback lookup", () => {
    expect(isUuidLike("550e8400-e29b-41d4-a716-446655440000")).toBe(true);
    expect(isUuidLike("ประกาศประชุม")).toBe(false);
  });

  it("builds cleanly encoded news paths and full share URLs", () => {
    expect(buildNewsPath("ข่าวหมู่บ้าน")).toBe(`/news/${encodeURIComponent("ข่าวหมู่บ้าน")}`);
    expect(buildNewsShareUrl("ข่าวหมู่บ้าน", "https://saeo-moo2.netlify.app")).toBe(
      `https://saeo-moo2.netlify.app/news/${encodeURIComponent("ข่าวหมู่บ้าน")}`,
    );
  });
});

describe("share helpers", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("builds properly encoded Facebook, LINE, and Twitter share URLs", () => {
    const url = "https://saeo-moo2.netlify.app/news/%E0%B8%82%E0%B9%88%E0%B8%B2%E0%B8%A7";
    const title = "ประชุมหมู่บ้านแซร์ออ ม.2";
    const links = buildSocialShareUrls(url, title);

    expect(links.facebook).toContain("facebook.com/sharer/sharer.php?u=");
    expect(links.facebook).toContain(encodeURIComponent(url));
    expect(links.line).toContain("social-plugins.line.me/lineit/share?url=");
    expect(links.line).toContain(encodeURIComponent(title));
    expect(links.twitter).toContain("twitter.com/intent/tweet?url=");
  });

  it("falls back to execCommand copy when navigator.clipboard rejects", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: vi.fn().mockRejectedValue(new Error("Clipboard blocked")),
      },
    });
    const execMock = vi.fn().mockReturnValue(true);
    document.execCommand = execMock;

    const ok = await copyTextToClipboard("https://saeo-moo2.netlify.app/news/test");
    expect(ok).toBe(true);
    expect(execMock).toHaveBeenCalledWith("copy");
  });
});
