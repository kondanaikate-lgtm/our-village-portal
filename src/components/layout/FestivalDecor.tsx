import type { CSSProperties } from "react";
import { Sparkles } from "lucide-react";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import {
  resolveEffectiveEffect,
  type EffectIntensity,
  type FestiveEffectType,
  type ThemeConfig,
} from "@/config/themes";

interface ParticleSpec {
  left: string;
  top: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  opacity: number;
  variant: number;
}

function buildParticles(
  count: number,
  seedOffset = 0,
  edgeOnly = false,
): ParticleSpec[] {
  const arr: ParticleSpec[] = [];
  for (let i = 0; i < count; i++) {
    const n = i + seedOffset;
    let leftPct: number;
    if (edgeOnly) {
      // Strictly keep particles in left 0-9% or right 90-98% gutters so center headlines/news are never covered
      const isLeft = i % 2 === 0;
      const offset = ((n * 2.9) % 8.5);
      leftPct = isLeft ? 0.5 + offset : 90 + offset;
    } else {
      leftPct = ((n * 19.7 + (n % 5) * 4.3) % 96) + 2;
    }

    const topPct = ((n * 23.1 + 7) % 84) + 6;
    const size = 11 + ((n * 7) % 18);
    const dur = 6 + ((n * 3) % 8);
    const delay = -((n * 1.37) % dur);
    const sway = (n % 2 === 0 ? 1 : -1) * (edgeOnly ? 10 : 18 + ((n * 9) % 34));
    const opacity = 0.7 + ((n % 4) * 0.08);
    arr.push({
      left: `${leftPct.toFixed(1)}%`,
      top: `${topPct.toFixed(1)}%`,
      size,
      duration: `${dur.toFixed(1)}s`,
      delay: `${delay.toFixed(2)}s`,
      sway: `${sway}px`,
      opacity: Math.min(1, opacity),
      variant: n % 4,
    });
  }
  return arr;
}

const COUNT_BY_INTENSITY: Record<EffectIntensity, { hero: number; global: number }> = {
  subtle: { hero: 16, global: 12 },
  normal: { hero: 30, global: 20 },
  grand: { hero: 50, global: 32 },
};

function renderParticleSvg(effect: FestiveEffectType, size: number, variant: number) {
  if (effect === "snow" || effect === "blizzard") {
    const scale = effect === "blizzard" ? 1.2 : 1;
    const s = Math.round(size * scale);
    if (variant === 0 || variant === 2) {
      return (
        <svg
          width={s + 4}
          height={s + 4}
          viewBox="0 0 24 24"
          fill="none"
          style={{ filter: "drop-shadow(0 0 7px rgba(255,255,255,0.95))" }}
        >
          <path
            d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07M12 5L10 7M12 5L14 7M12 19L10 17M12 19L14 17M5 12L7 10M5 12L7 14M19 12L17 10M19 12L17 14"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    return (
      <span
        className="block rounded-full bg-white"
        style={{
          width: `${Math.max(7, s * 0.62)}px`,
          height: `${Math.max(7, s * 0.62)}px`,
          boxShadow: "0 0 12px 3px rgba(255, 255, 255, 0.9)",
        }}
      />
    );
  }

  if (effect === "fireworks") {
    const colors = ["#FDE047", "#F43F5E", "#38BDF8", "#A855F7"];
    const color = colors[variant % colors.length];
    const s = size + 24;
    return (
      <svg
        width={s}
        height={s}
        viewBox="0 0 48 48"
        fill="none"
        style={{ filter: `drop-shadow(0 0 10px ${color})` }}
      >
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <line
            key={deg}
            x1="24"
            y1="24"
            x2={24 + Math.cos((deg * Math.PI) / 180) * 19}
            y2={24 + Math.sin((deg * Math.PI) / 180) * 19}
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />
        ))}
        <circle cx="24" cy="24" r="3.5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (effect === "confetti") {
    const colors = ["#FACC15", "#EC4899", "#38BDF8", "#22C55E"];
    const bg = colors[variant % colors.length];
    return (
      <span
        className="block rounded-sm"
        style={{
          width: `${Math.max(7, size * 0.55)}px`,
          height: `${Math.max(12, size * 0.9)}px`,
          backgroundColor: bg,
          boxShadow: `0 0 6px ${bg}88`,
        }}
      />
    );
  }

  if (effect === "water") {
    if (variant === 2 || variant === 3) {
      return (
        <svg
          width={size + 2}
          height={size + 2}
          viewBox="0 0 20 20"
          fill="none"
          style={{ filter: "drop-shadow(0 0 6px rgba(250,204,21,0.8))" }}
        >
          <path
            d="M10 1C14 4.5 16.5 9 14 14.5C12.2 18 7.8 18 6 14.5C3.5 9 6 4.5 10 1Z"
            fill="#FACC15"
          />
        </svg>
      );
    }
    return (
      <svg
        width={size}
        height={size * 1.3}
        viewBox="0 0 16 22"
        fill="none"
        style={{ filter: "drop-shadow(0 0 7px rgba(56,189,248,0.9))" }}
      >
        <path
          d="M8 1C8 1 15 9.2 15 14.2C15 18 11.9 21 8 21C4.1 21 1 18 1 14.2C1 9.2 8 1 8 1Z"
          fill="rgba(186, 230, 253, 0.92)"
          stroke="#FFFFFF"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (effect === "lanterns") {
    const w = size + 12;
    const h = Math.round(w * 1.35);
    return (
      <svg
        width={w}
        height={h}
        viewBox="0 0 28 38"
        fill="none"
        style={{ filter: "drop-shadow(0 0 12px rgba(251,191,36,0.95))" }}
      >
        <defs>
          <radialGradient id={`lg-${variant}`} cx="50%" cy="62%" r="55%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </radialGradient>
        </defs>
        <path
          d="M6 10C6 4.5 9.6 2 14 2C18.4 2 22 4.5 22 10L20 30C20 31.5 17.5 33 14 33C10.5 33 8 31.5 8 30L6 10Z"
          fill={`url(#lg-${variant})`}
          stroke="#FDE68A"
          strokeWidth="1.2"
        />
        <ellipse cx="14" cy="32.5" rx="4.5" ry="2.2" fill="#FEF9C3" />
      </svg>
    );
  }

  if (effect === "sakura") {
    const fill = variant % 2 === 0 ? "#F9A8D4" : "#FBCFE8";
    return (
      <svg
        width={size + 2}
        height={size + 2}
        viewBox="0 0 20 20"
        fill="none"
        style={{ filter: "drop-shadow(0 0 6px rgba(244,114,182,0.75))" }}
      >
        <path
          d="M10 2C14.5 3.5 17 8.5 13 14.5C11.5 16.8 8.5 16.8 7 14.5C3 8.5 5.5 3.5 10 2Z"
          fill={fill}
        />
      </svg>
    );
  }

  if (effect === "hearts") {
    const fill = variant % 2 === 0 ? "#FB7185" : "#FDE047";
    return (
      <svg
        width={size + 2}
        height={size + 2}
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: `drop-shadow(0 0 7px ${fill}AA)` }}
      >
        <path
          d="M12 21s-7.5-4.7-9.5-9.2C1 8.4 3 5 6.4 5c2 0 3.6 1 5.6 3 2-2 3.6-3 5.6-3C21 5 23 8.4 21.5 11.8 19.5 16.3 12 21 12 21z"
          fill={fill}
        />
      </svg>
    );
  }

  if (effect === "leaves") {
    const fills = ["#F59E0B", "#D97706", "#EAB308", "#EA580C"];
    const fill = fills[variant % fills.length];
    return (
      <svg
        width={size + 4}
        height={size + 4}
        viewBox="0 0 24 24"
        fill="none"
        style={{ filter: "drop-shadow(0 0 5px rgba(217,119,6,0.65))" }}
      >
        <path
          d="M19 3C11 3 5 8 4 17C13 17 19 11 19 3Z"
          fill={fill}
        />
        <path d="M4 20L14 10" stroke="#FEF08A" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (effect === "petals") {
    const fill = variant === 0 ? "#FDE047" : variant === 1 ? "#FFFFFF" : "#F59E0B";
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 20 20"
        fill="none"
        style={{ filter: "drop-shadow(0 0 6px rgba(253,224,71,0.8))" }}
      >
        <path
          d="M10 1C14 4 17 9 13.5 15C11.5 18.2 7.5 18 5.5 14.5C3.5 11 6 4 10 1Z"
          fill={fill}
        />
      </svg>
    );
  }

  // Default: rich golden sparkles & twinkling bokeh
  if (variant === 0 || variant === 2) {
    return (
      <svg
        width={size + 3}
        height={size + 3}
        viewBox="0 0 20 20"
        fill="none"
        style={{ filter: "drop-shadow(0 0 9px rgba(250,204,21,0.95))" }}
      >
        <path
          d="M10 0L12.4 7.6L20 10L12.4 12.4L10 20L7.6 12.4L0 10L7.6 7.6L10 0Z"
          fill="#FDE047"
        />
      </svg>
    );
  }
  return (
    <span
      className="block rounded-full"
      style={{
        width: `${Math.max(8, size * 0.65)}px`,
        height: `${Math.max(8, size * 0.65)}px`,
        background:
          "radial-gradient(circle, rgba(254,240,138,0.95) 0%, rgba(245,158,11,0.4) 70%, transparent 100%)",
        boxShadow: "0 0 12px 3px rgba(250, 204, 21, 0.55)",
      }}
    />
  );
}

export const FestivalGreetingRibbon = () => {
  const { themeConfig, activeThemeDef } = useThemeConfig();
  const message = (themeConfig.greetingText || activeThemeDef.defaultGreeting).trim();

  if (!themeConfig.showGreetingRibbon || !message) return null;

  return (
    <div className="bg-gradient-gold text-gold-foreground border-b border-primary/15">
      <div className="container py-2 flex items-center justify-center gap-2 text-xs sm:text-sm font-semibold text-center">
        <Sparkles className="h-4 w-4 shrink-0" />
        <span>{message}</span>
        <Sparkles className="h-4 w-4 shrink-0 hidden sm:inline" />
      </div>
    </div>
  );
};

/**
 * Rich, prominent festival visual effects layer rendered directly inside the Hero section
 * BEHIND text/cards (z-[5]) so it's grand and unmistakable without blocking buttons or text.
 */
export const HeroFestivalLayer = ({ configOverride }: { configOverride?: ThemeConfig }) => {
  const { themeConfig } = useThemeConfig();
  const cfg = configOverride ?? themeConfig;
  const effect = resolveEffectiveEffect(cfg);

  if (effect === "none") return null;

  const intensity = cfg.effectIntensity ?? "grand";
  const baseCount = COUNT_BY_INTENSITY[intensity].hero;
  const count = effect === "blizzard" ? Math.round(baseCount * 1.45) : baseCount;
  const particles = buildParticles(count, 3, false);
  const isRising = effect === "lanterns" || effect === "hearts";
  const isTwinkle = effect === "sparkles";
  const isFirework = effect === "fireworks";

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none z-[5]"
    >
      {intensity !== "subtle" && (
        <>
          <div
            className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-35"
            style={{
              background:
                effect === "snow" || effect === "blizzard"
                  ? "radial-gradient(circle, rgba(255,255,255,0.75), transparent 70%)"
                  : effect === "water"
                    ? "radial-gradient(circle, rgba(56,189,248,0.7), transparent 70%)"
                    : "radial-gradient(circle, rgba(250,204,21,0.6), transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full blur-3xl opacity-30"
            style={{
              background:
                effect === "lanterns"
                  ? "radial-gradient(circle, rgba(245,158,11,0.75), transparent 70%)"
                  : "radial-gradient(circle, rgba(253,224,71,0.5), transparent 70%)",
            }}
          />
        </>
      )}

      {particles.map((p, idx) => (
        <span
          key={`${effect}-${idx}`}
          className={
            isFirework
              ? "absolute animate-festival-firework"
              : isTwinkle
                ? "absolute animate-festival-twinkle"
                : isRising
                  ? "absolute top-0 animate-festival-rise-local"
                  : "absolute -top-8 animate-festival-fall-local"
          }
          style={
            {
              left: p.left,
              top: isTwinkle || isFirework ? p.top : undefined,
              "--drift-duration":
                isTwinkle || isFirework ? `${2.4 + (idx % 4) * 0.85}s` : p.duration,
              "--drift-delay": p.delay,
              "--drift-sway": p.sway,
              "--particle-opacity": p.opacity,
            } as CSSProperties
          }
        >
          {renderParticleSvg(effect, p.size, p.variant)}
        </span>
      ))}
    </div>
  );
};

/**
 * Full-site ambient festival layer honoring effectPlacement:
 * - "hero-only": disabled globally (shows strictly inside Hero)
 * - "behind-content": frames left & right outer edges of viewport so news headlines & body text are NEVER obscured
 * - "full-overlay": rains across the entire screen
 */
export const FestivalAmbientOverlay = () => {
  const { themeConfig } = useThemeConfig();
  const effect = resolveEffectiveEffect(themeConfig);

  if (effect === "none" || themeConfig.effectPlacement === "hero-only") return null;

  const isEdgeSafe = themeConfig.effectPlacement === "behind-content";
  const intensity = themeConfig.effectIntensity ?? "grand";
  const baseCount = COUNT_BY_INTENSITY[intensity].global;
  const count = effect === "blizzard" ? Math.round(baseCount * 1.4) : baseCount;
  const particles = buildParticles(count, 41, isEdgeSafe);
  const isFirework = effect === "fireworks";
  const isTwinkle = effect === "sparkles";

  return (
    <div
      aria-hidden="true"
      className={
        isEdgeSafe
          ? "fixed inset-0 pointer-events-none z-20 overflow-hidden"
          : "fixed inset-0 pointer-events-none z-40 overflow-hidden"
      }
    >
      {particles.map((p, idx) => (
        <span
          key={`global-${effect}-${idx}`}
          className={
            isFirework
              ? "absolute animate-festival-firework"
              : isTwinkle
                ? "absolute animate-festival-twinkle"
                : "absolute -top-8 animate-festival-drift"
          }
          style={
            {
              left: p.left,
              top: isTwinkle || isFirework ? p.top : undefined,
              "--drift-duration":
                isTwinkle || isFirework
                  ? `${2.8 + (idx % 4) * 0.9}s`
                  : `${parseFloat(p.duration) + 3.5}s`,
              "--drift-delay": p.delay,
              "--drift-sway": p.sway,
              "--particle-opacity": isEdgeSafe
                ? Math.min(0.85, p.opacity * 0.85)
                : Math.min(0.92, p.opacity * 0.92),
            } as CSSProperties
          }
        >
          {renderParticleSvg(effect, Math.max(9, p.size - 1), p.variant)}
        </span>
      ))}
    </div>
  );
};
