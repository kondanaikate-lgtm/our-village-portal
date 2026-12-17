export interface MapConfig {
  placeLabel: string;
  shareUrl: string;
  coordinates: string;
  embedInput: string;
  showOnHome: boolean;
}

export const DEFAULT_MAP_CONFIG: MapConfig = {
  placeLabel: "หมู่บ้านแซร์ออ หมู่ที่ 2 (ที่ทำการผู้ใหญ่บ้าน)",
  shareUrl: "https://maps.app.goo.gl/ESyBcE4w7zGunUf26",
  coordinates: "13.906938, 102.518957",
  embedInput: "",
  showOnHome: true,
};

const COORD_PAIR_REGEX = /(-?\d{1,2}\.\d{3,})\s*,\s*\+?\s*(-?\d{1,3}\.\d{3,})/;

export function extractCoordinates(input: string | null | undefined): string | null {
  if (!input) return null;
  const match = input.match(COORD_PAIR_REGEX);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Number.isNaN(lat) || Number.isNaN(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return null;
  }
  return `${match[1]},${match[2]}`;
}

function extractSafeIframeSrc(input: string): string | null {
  const srcMatch = input.match(/src=["'](https:\/\/[^"']+)["']/i);
  if (srcMatch?.[1]) {
    try {
      const parsed = new URL(srcMatch[1]);
      if (parsed.protocol === "https:") return parsed.toString();
    } catch {
      return null;
    }
  }
  return null;
}

function buildCoordEmbedUrl(coords: string): string {
  const compact = coords.replace(/\s+/g, "");
  return `https://maps.google.com/maps?q=${compact}&z=16&output=embed`;
}

/**
 * Resolves a safe HTTPS Google Maps embed URL from admin settings:
 * 1. Explicit iframe HTML or google.com/maps/embed URL in embedInput
 * 2. Coordinates found in embedInput or shareUrl or coordinates field
 * 3. Default coordinates (13.906938, 102.518957)
 */
export function resolveMapEmbedUrl(config: MapConfig): string {
  const embedInput = config.embedInput?.trim() ?? "";

  if (embedInput) {
    const iframeSrc = extractSafeIframeSrc(embedInput);
    if (iframeSrc) return iframeSrc;

    if (/^https:\/\//i.test(embedInput)) {
      try {
        const u = new URL(embedInput);
        if (
          u.protocol === "https:" &&
          (u.pathname.includes("/maps/embed") || u.searchParams.get("output") === "embed")
        ) {
          return u.toString();
        }
      } catch {
        // continue to coordinate parsing
      }
    }

    const coordsFromEmbed = extractCoordinates(embedInput);
    if (coordsFromEmbed) return buildCoordEmbedUrl(coordsFromEmbed);
  }

  const coordsFromField = extractCoordinates(config.coordinates);
  if (coordsFromField) return buildCoordEmbedUrl(coordsFromField);

  const coordsFromShare = extractCoordinates(config.shareUrl);
  if (coordsFromShare) return buildCoordEmbedUrl(coordsFromShare);

  return buildCoordEmbedUrl(DEFAULT_MAP_CONFIG.coordinates);
}
