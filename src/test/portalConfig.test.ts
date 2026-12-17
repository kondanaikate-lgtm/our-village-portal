import { describe, expect, it } from "vitest";
import {
  DEFAULT_MAP_CONFIG,
  extractCoordinates,
  resolveMapEmbedUrl,
} from "@/config/map";
import {
  DEFAULT_THEME_CONFIG,
  FESTIVAL_THEME_LIST,
  FESTIVAL_THEMES,
  isFestivalThemeId,
  resolveEffectiveEffect,
} from "@/config/themes";
import { parsePortalJson } from "@/lib/portalJson";

describe("festival themes config", () => {
  it("defaults to royal purple-gold theme", () => {
    expect(DEFAULT_THEME_CONFIG.preset).toBe("purple-gold");
    expect(FESTIVAL_THEMES["purple-gold"].name).toContain("ม่วง");
  });

  it("resolves festival effect style and hero tint/opacity defaults", () => {
    expect(DEFAULT_THEME_CONFIG.heroTintFollowTheme).toBe(true);
    expect(DEFAULT_THEME_CONFIG.heroOverlayOpacity).toBe(78);
    expect(DEFAULT_THEME_CONFIG.effectIntensity).toBe("grand");
    expect(resolveEffectiveEffect({ ...DEFAULT_THEME_CONFIG, preset: "new-year" })).toBe("blizzard");
    expect(
      resolveEffectiveEffect({ ...DEFAULT_THEME_CONFIG, preset: "purple-gold", effectStyle: "snow" }),
    ).toBe("snow");
    expect(
      resolveEffectiveEffect({ ...DEFAULT_THEME_CONFIG, showFestiveEffect: false }),
    ).toBe("none");
  });
});

describe("Google Maps config & parser", () => {
  it("defaults to the user-provided village Google Maps link and resolved coordinates", () => {
    expect(DEFAULT_MAP_CONFIG.shareUrl).toBe("https://maps.app.goo.gl/ESyBcE4w7zGunUf26");
    expect(DEFAULT_MAP_CONFIG.coordinates).toBe("13.906938, 102.518957");
    expect(resolveMapEmbedUrl(DEFAULT_MAP_CONFIG)).toBe(
      "https://maps.google.com/maps?q=13.906938,102.518957&z=16&output=embed",
    );
  });

  it("extracts coordinates from raw lat,lng and Google Maps @lat,lng URLs", () => {
    expect(extractCoordinates("13.906938, 102.518957")).toBe("13.906938,102.518957");
    expect(
      extractCoordinates("https://www.google.com/maps/@13.906938,102.518957,17z"),
    ).toBe("13.906938,102.518957");
    expect(
      extractCoordinates("https://www.google.com/maps/search/13.906938,+102.518957?entry=tts"),
    ).toBe("13.906938,102.518957");
  });

  it("extracts safe https src from pasted Google Maps iframe HTML", () => {
    const html =
      '<iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12" width="600" height="450"></iframe>';
    expect(
      resolveMapEmbedUrl({
        ...DEFAULT_MAP_CONFIG,
        embedInput: html,
      }),
    ).toBe("https://www.google.com/maps/embed?pb=!1m18!1m12");
  });

  it("rejects javascript: URLs and falls back safely to coordinates", () => {
    const url = resolveMapEmbedUrl({
      ...DEFAULT_MAP_CONFIG,
      embedInput: "javascript:alert(1)",
    });
    expect(url.startsWith("https://maps.google.com/")).toBe(true);
  });
});

describe("parsePortalJson", () => {
  it("merges valid JSON with fallback defaults", () => {
    const fallback = { preset: "purple-gold", showFestiveEffect: true };
    expect(parsePortalJson('{"preset":"songkran"}', fallback)).toEqual({
      preset: "songkran",
      showFestiveEffect: true,
    });
  });

  it("returns fallback safely for malformed or empty JSON", () => {
    const fallback = { a: 1 };
    expect(parsePortalJson("{broken json", fallback)).toEqual(fallback);
    expect(parsePortalJson(null, fallback)).toEqual(fallback);
    expect(parsePortalJson("", fallback)).toEqual(fallback);
  });
});
