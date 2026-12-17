import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type FontScaleLevel = "normal" | "large" | "xlarge";

interface AccessibilityContextValue {
  fontScale: FontScaleLevel;
  setFontScale: (level: FontScaleLevel) => void;
  increaseFont: () => void;
  decreaseFont: () => void;
  resetFont: () => void;
}

const STORAGE_KEY = "village-font-scale";

const SCALE_PERCENT: Record<FontScaleLevel, string> = {
  normal: "100%",
  large: "112.5%",
  xlarge: "125%",
};

const ORDER: FontScaleLevel[] = ["normal", "large", "xlarge"];

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export const AccessibilityProvider = ({ children }: { children: ReactNode }) => {
  const [fontScale, setFontScaleState] = useState<FontScaleLevel>(() => {
    if (typeof window === "undefined") return "normal";
    const saved = window.localStorage.getItem(STORAGE_KEY) as FontScaleLevel | null;
    return saved && saved in SCALE_PERCENT ? saved : "normal";
  });

  useEffect(() => {
    document.documentElement.style.fontSize = SCALE_PERCENT[fontScale];
    try {
      window.localStorage.setItem(STORAGE_KEY, fontScale);
    } catch {
      // ignore storage errors
    }
  }, [fontScale]);

  const setFontScale = (level: FontScaleLevel) => setFontScaleState(level);
  const increaseFont = () =>
    setFontScaleState((curr) => ORDER[Math.min(ORDER.length - 1, ORDER.indexOf(curr) + 1)]);
  const decreaseFont = () =>
    setFontScaleState((curr) => ORDER[Math.max(0, ORDER.indexOf(curr) - 1)]);
  const resetFont = () => setFontScaleState("normal");

  return (
    <AccessibilityContext.Provider
      value={{ fontScale, setFontScale, increaseFont, decreaseFont, resetFont }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export const useAccessibility = () => {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    return {
      fontScale: "normal" as FontScaleLevel,
      setFontScale: () => {},
      increaseFont: () => {},
      decreaseFont: () => {},
      resetFont: () => {},
    };
  }
  return ctx;
};
