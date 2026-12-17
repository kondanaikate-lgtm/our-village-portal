import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { NAV_ITEMS, type NavItem } from "@/config/site";
import { DEFAULT_MAP_CONFIG, type MapConfig } from "@/config/map";
import {
  DEFAULT_THEME_CONFIG,
  isFestivalThemeId,
  type ThemeConfig,
} from "@/config/themes";
import {
  DEFAULT_EMERGENCY_CONTACTS,
  DEFAULT_VILLAGE_STATS,
  normalizeEmergencyContacts,
  normalizeVillageStats,
  VILLAGE_EXTRA_CONFIG_KEYS,
  type EmergencyContactItem,
  type VillageStatItem,
} from "@/config/villageInfo";
import { parsePortalArrayJson, parsePortalJson } from "@/lib/portalJson";

export interface EditableNavItem extends NavItem {
  id: string;
  visible: boolean;
  external?: boolean;
}

export const PORTAL_CONFIG_KEYS = {
  theme: "site-theme-config",
  map: "site-map-config",
  menu: "site-menu-config",
  legacyMap: "contact-map",
} as const;

export const DEFAULT_EDITABLE_MENU: EditableNavItem[] = NAV_ITEMS.map((item, idx) => ({
  ...item,
  id: `nav-${idx + 1}`,
  visible: true,
}));

function normalizeThemeConfig(raw: string | null | undefined): ThemeConfig {
  const merged = parsePortalJson<Record<string, unknown>>(
    raw,
    DEFAULT_THEME_CONFIG as unknown as Record<string, unknown>,
  );
  const rawOpacity = Number(merged.heroOverlayOpacity);
  const heroOverlayOpacity = Number.isFinite(rawOpacity)
    ? Math.min(95, Math.max(0, Math.round(rawOpacity)))
    : DEFAULT_THEME_CONFIG.heroOverlayOpacity;

  const validStyles = [
    "auto",
    "none",
    "snow",
    "blizzard",
    "sparkles",
    "fireworks",
    "confetti",
    "water",
    "lanterns",
    "petals",
    "sakura",
    "hearts",
    "leaves",
  ];
  const effectStyle = validStyles.includes(String(merged.effectStyle))
    ? (merged.effectStyle as ThemeConfig["effectStyle"])
    : DEFAULT_THEME_CONFIG.effectStyle;

  const validIntensity = ["subtle", "normal", "grand"];
  const effectIntensity = validIntensity.includes(String(merged.effectIntensity))
    ? (merged.effectIntensity as ThemeConfig["effectIntensity"])
    : DEFAULT_THEME_CONFIG.effectIntensity;

  const validPlacement = ["behind-content", "full-overlay", "hero-only"];
  const effectPlacement = validPlacement.includes(String(merged.effectPlacement))
    ? (merged.effectPlacement as ThemeConfig["effectPlacement"])
    : DEFAULT_THEME_CONFIG.effectPlacement;

  const validSpeed = ["slow", "normal", "fast"];
  const tickerSpeed = validSpeed.includes(String(merged.tickerSpeed))
    ? (merged.tickerSpeed as ThemeConfig["tickerSpeed"])
    : DEFAULT_THEME_CONFIG.tickerSpeed;

  const validTone = ["gold", "urgent", "primary"];
  const tickerTone = validTone.includes(String(merged.tickerTone))
    ? (merged.tickerTone as ThemeConfig["tickerTone"])
    : DEFAULT_THEME_CONFIG.tickerTone;

  const tickerMessages = Array.isArray(merged.tickerMessages)
    ? (merged.tickerMessages as unknown[])
        .filter((m): m is string => typeof m === "string" && m.trim().length > 0)
        .map((m) => m.trim())
    : DEFAULT_THEME_CONFIG.tickerMessages;

  const rawLeadDays = Number(merged.autoFestivalLeadDays);
  const autoFestivalLeadDays = Number.isFinite(rawLeadDays)
    ? Math.min(30, Math.max(0, Math.round(rawLeadDays)))
    : DEFAULT_THEME_CONFIG.autoFestivalLeadDays;

  return {
    preset: isFestivalThemeId(merged.preset) ? merged.preset : DEFAULT_THEME_CONFIG.preset,
    showGreetingRibbon: Boolean(merged.showGreetingRibbon),
    greetingText: typeof merged.greetingText === "string" ? merged.greetingText : "",
    showFestiveEffect: merged.showFestiveEffect !== false,
    effectStyle,
    effectIntensity,
    effectPlacement,
    showFestiveFrame: merged.showFestiveFrame !== false,
    heroTintFollowTheme: merged.heroTintFollowTheme !== false,
    heroOverlayOpacity,
    tickerEnabled: merged.tickerEnabled !== false,
    tickerMessages: tickerMessages.length > 0 ? tickerMessages : DEFAULT_THEME_CONFIG.tickerMessages,
    tickerSpeed,
    tickerTone,
    autoFestivalEnabled: Boolean(merged.autoFestivalEnabled),
    autoFestivalLeadDays,
  };
}

function normalizeMapConfig(
  raw: string | null | undefined,
  legacyMap: string | null | undefined,
): MapConfig {
  const parsed = parsePortalJson<Record<string, unknown>>(
    raw,
    DEFAULT_MAP_CONFIG as unknown as Record<string, unknown>,
  );
  const embedInput =
    typeof parsed.embedInput === "string" && parsed.embedInput.trim()
      ? parsed.embedInput
      : !raw && legacyMap?.trim()
        ? legacyMap.trim()
        : "";

  return {
    placeLabel:
      typeof parsed.placeLabel === "string" && parsed.placeLabel.trim()
        ? parsed.placeLabel
        : DEFAULT_MAP_CONFIG.placeLabel,
    shareUrl:
      typeof parsed.shareUrl === "string" && parsed.shareUrl.trim()
        ? parsed.shareUrl
        : DEFAULT_MAP_CONFIG.shareUrl,
    coordinates:
      typeof parsed.coordinates === "string" && parsed.coordinates.trim()
        ? parsed.coordinates
        : DEFAULT_MAP_CONFIG.coordinates,
    embedInput,
    showOnHome: parsed.showOnHome !== false,
  };
}

function normalizeMenuConfig(raw: string | null | undefined): EditableNavItem[] {
  const items = parsePortalArrayJson<Partial<EditableNavItem>>(raw, DEFAULT_EDITABLE_MENU);
  const valid = items
    .filter((item) => typeof item?.label === "string" && typeof item?.href === "string")
    .map((item, idx) => ({
      id: typeof item.id === "string" && item.id ? item.id : `nav-${idx + 1}`,
      label: item.label!.trim(),
      href: item.href!.trim(),
      visible: item.visible !== false,
      external: Boolean(item.external) || /^https?:\/\//i.test(item.href!.trim()),
      children: Array.isArray(item.children)
        ? item.children.filter(
            (c) => typeof c?.label === "string" && typeof c?.href === "string",
          )
        : undefined,
    }));
  return valid.length > 0 ? valid : DEFAULT_EDITABLE_MENU;
}

export async function saveVillageConfigRow(
  sectionKey: string,
  title: string,
  payload: unknown,
  userId?: string | null,
) {
  const content = JSON.stringify(payload);
  const { data: existing } = await supabase
    .from("village_info")
    .select("id")
    .eq("section_key", sectionKey)
    .maybeSingle();

  if (existing?.id) {
    return supabase
      .from("village_info")
      .update({
        title,
        content,
        updated_by: userId ?? null,
      })
      .eq("id", existing.id);
  }

  return supabase.from("village_info").insert({
    section_key: sectionKey,
    title,
    content,
    updated_by: userId ?? null,
  });
}

export function usePortalConfig() {
  const [themeConfig, setThemeConfig] = useState<ThemeConfig>(DEFAULT_THEME_CONFIG);
  const [mapConfig, setMapConfig] = useState<MapConfig>(DEFAULT_MAP_CONFIG);
  const [menuItems, setMenuItems] = useState<EditableNavItem[]>(DEFAULT_EDITABLE_MENU);
  const [villageStats, setVillageStats] = useState<VillageStatItem[]>(DEFAULT_VILLAGE_STATS);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContactItem[]>(
    DEFAULT_EMERGENCY_CONTACTS,
  );
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from("village_info")
      .select("section_key,content")
      .in("section_key", [
        PORTAL_CONFIG_KEYS.theme,
        PORTAL_CONFIG_KEYS.map,
        PORTAL_CONFIG_KEYS.menu,
        PORTAL_CONFIG_KEYS.legacyMap,
        VILLAGE_EXTRA_CONFIG_KEYS.stats,
        VILLAGE_EXTRA_CONFIG_KEYS.emergency,
      ]);

    const byKey = new Map<string, string | null>();
    (data ?? []).forEach((row) => byKey.set(row.section_key, row.content));

    setThemeConfig(normalizeThemeConfig(byKey.get(PORTAL_CONFIG_KEYS.theme)));
    setMapConfig(
      normalizeMapConfig(
        byKey.get(PORTAL_CONFIG_KEYS.map),
        byKey.get(PORTAL_CONFIG_KEYS.legacyMap),
      ),
    );
    setMenuItems(normalizeMenuConfig(byKey.get(PORTAL_CONFIG_KEYS.menu)));
    setVillageStats(normalizeVillageStats(byKey.get(VILLAGE_EXTRA_CONFIG_KEYS.stats)));
    setEmergencyContacts(
      normalizeEmergencyContacts(byKey.get(VILLAGE_EXTRA_CONFIG_KEYS.emergency)),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return {
    themeConfig,
    mapConfig,
    menuItems,
    visibleMenuItems: menuItems.filter((m) => m.visible),
    villageStats,
    emergencyContacts,
    loading,
    reload,
  };
}
