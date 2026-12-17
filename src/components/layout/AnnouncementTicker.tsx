import type { CSSProperties } from "react";
import { Megaphone, Sparkles } from "lucide-react";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { cn } from "@/lib/utils";

const SPEED_SECONDS = {
  slow: "44s",
  normal: "26s",
  fast: "15s",
} as const;

export const AnnouncementTicker = () => {
  const { themeConfig } = useThemeConfig();

  if (!themeConfig.tickerEnabled) return null;
  const messages = (themeConfig.tickerMessages ?? []).filter((m) => m.trim().length > 0);
  if (messages.length === 0) return null;

  const toneBarClass =
    themeConfig.tickerTone === "urgent"
      ? "bg-destructive text-destructive-foreground"
      : themeConfig.tickerTone === "primary"
        ? "bg-primary text-primary-foreground"
        : "bg-gradient-gold text-gold-foreground";

  const badgeClass =
    themeConfig.tickerTone === "urgent"
      ? "bg-white text-destructive"
      : themeConfig.tickerTone === "primary"
        ? "bg-accent text-accent-foreground"
        : "bg-primary-deep text-accent";

  const duration = SPEED_SECONDS[themeConfig.tickerSpeed] ?? "26s";

  const renderTrack = (keyPrefix: string) => (
    <div className="flex items-center shrink-0">
      {messages.map((msg, idx) => (
        <span
          key={`${keyPrefix}-${idx}`}
          className="inline-flex items-center gap-3 px-6 text-xs sm:text-sm font-semibold whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5 opacity-80 shrink-0" />
          <span>{msg}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "relative z-30 border-b border-black/10 overflow-hidden",
        toneBarClass,
      )}
      role="region"
      aria-label="ข้อความประกาศวิ่ง"
    >
      <div className="flex items-center h-9 sm:h-10">
        {/* Static left badge */}
        <div
          className={cn(
            "relative z-10 h-full px-3 sm:px-4 flex items-center gap-1.5 text-xs font-display font-bold shrink-0 shadow-md",
            badgeClass,
          )}
        >
          <Megaphone className="h-3.5 w-3.5 shrink-0" />
          <span>ประกาศ</span>
        </div>

        {/* Continuous seamless marquee track (pauses on hover/tap) */}
        <div className="marquee-wrap flex-1 overflow-hidden">
          <div
            className="animate-marquee-scroll items-center"
            style={{ "--marquee-duration": duration } as CSSProperties}
          >
            {renderTrack("a")}
            {renderTrack("b")}
          </div>
        </div>
      </div>
    </div>
  );
};
