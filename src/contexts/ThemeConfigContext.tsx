import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_THEME_CONFIG,
  FESTIVAL_THEMES,
  type FestivalThemeDefinition,
  type ThemeConfig,
} from "@/config/themes";
import { DEFAULT_MAP_CONFIG, type MapConfig } from "@/config/map";
import {
  DEFAULT_EMERGENCY_CONTACTS,
  DEFAULT_VILLAGE_STATS,
  type EmergencyContactItem,
  type VillageStatItem,
} from "@/config/villageInfo";
import {
  DEFAULT_EDITABLE_MENU,
  usePortalConfig,
  type EditableNavItem,
} from "@/hooks/use-portal-config";

interface ThemeConfigContextValue {
  themeConfig: ThemeConfig;
  activeThemeDef: FestivalThemeDefinition;
  previewTheme: ThemeConfig | null;
  setPreviewTheme: (next: ThemeConfig | null) => void;
  mapConfig: MapConfig;
  menuItems: EditableNavItem[];
  visibleMenuItems: EditableNavItem[];
  villageStats: VillageStatItem[];
  emergencyContacts: EmergencyContactItem[];
  loading: boolean;
  reloadConfig: () => Promise<void>;
}

const ThemeConfigContext = createContext<ThemeConfigContextValue | null>(null);

export const ThemeConfigProvider = ({ children }: { children: ReactNode }) => {
  const {
    themeConfig,
    mapConfig,
    menuItems,
    visibleMenuItems,
    villageStats,
    emergencyContacts,
    loading,
    reload,
  } = usePortalConfig();
  const [previewTheme, setPreviewTheme] = useState<ThemeConfig | null>(null);

  const effectiveTheme = previewTheme ?? themeConfig;
  const activeThemeDef =
    FESTIVAL_THEMES[effectiveTheme.preset] ?? FESTIVAL_THEMES["purple-gold"];

  useEffect(() => {
    document.documentElement.setAttribute("data-festival-theme", effectiveTheme.preset);
  }, [effectiveTheme.preset]);

  const value = useMemo<ThemeConfigContextValue>(
    () => ({
      themeConfig: effectiveTheme,
      activeThemeDef,
      previewTheme,
      setPreviewTheme,
      mapConfig,
      menuItems,
      visibleMenuItems,
      villageStats,
      emergencyContacts,
      loading,
      reloadConfig: reload,
    }),
    [
      effectiveTheme,
      activeThemeDef,
      previewTheme,
      mapConfig,
      menuItems,
      visibleMenuItems,
      villageStats,
      emergencyContacts,
      loading,
      reload,
    ],
  );

  return (
    <ThemeConfigContext.Provider value={value}>
      {children}
    </ThemeConfigContext.Provider>
  );
};

export const useThemeConfig = () => {
  const ctx = useContext(ThemeConfigContext);
  if (!ctx) {
    return {
      themeConfig: DEFAULT_THEME_CONFIG,
      activeThemeDef: FESTIVAL_THEMES["purple-gold"],
      previewTheme: null,
      setPreviewTheme: () => {},
      mapConfig: DEFAULT_MAP_CONFIG,
      menuItems: DEFAULT_EDITABLE_MENU,
      visibleMenuItems: DEFAULT_EDITABLE_MENU,
      villageStats: DEFAULT_VILLAGE_STATS,
      emergencyContacts: DEFAULT_EMERGENCY_CONTACTS,
      loading: false,
      reloadConfig: async () => {},
    };
  }
  return ctx;
};
