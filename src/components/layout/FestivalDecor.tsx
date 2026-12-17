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
  top?: string;
  size: number;
  duration: string;
  delay: string;
  sway: string;
  opacity: number;
  variant: number;
}

// Deterministic rich particle generator (no Math.random hydration mismatch)
function buildParticles(count: number, seedOffset = 0): ParticleSpec[] {
  const arr: ParticleSpec[] = [];
  for (let i = 0; i < count; i++) {
    const n = i + seedOffset;
    const leftPct = ((n * 19.7 + (n % 5) * 4.3) % 96) + 2;
    const topPct = ((n * 23.1 + 7) % 86) + 4;
    const size = 10 + ((n * 7) % 18); // 10px - 27px
    const dur = 6.5 + ((n * 3) % 8); // 6.5s - 14.5s
    const delay = -((n * 1.37) % dur); // negative delay so scene starts ALREADY full!
    const sway = (n % 2 === 0 ? 1 : -1) * (16 + ((n * 9) % 34));
    const opacity = 0.65 + ((n % 4) * 0.09);
    arr.push({
      left: `${leftPct.toFixed(1)}%`,
      top: `${topPct.toFixed(1)}%`,
      size,
      duration: `${dur.toFixed(1)}s`,
      delay: `${delay.toFixed(2)}s`,
      sway: `${sway}px`,
      opacity: Math.min(1, opacity),
      variant: n % 3,
    });
  }
  return arr;
}

const COUNT_BY_INTENSITY: Record<EffectIntensity, { hero: number; global: number }> = {
  subtle: { hero: 14, global: 8 },
  normal: { hero: 26, global: 16 },
  grand: { hero: 44, global: 26 },
};

function renderParticleSvg(effect: FestiveEffectType, size: number, variant: number) {
  if (effect === "snow") {
    if (variant === 0) {
      // Crisp 6-point glowing snowflake
      return (
        <svg
          width={size + 4}
          height={size + 4}
          viewBox="0 0 24 24"
          fill="none"
          style={{ filter: "drop-shadow(0 0 6px rgba(255,255,255,0.85))" }}
        >
          <path
            d="M12 2V22M2 12H22M4.93 4.93L19.07 19.07M19.07 4.93L4.93 19.07M12 5L10 7M12 5L14 7M12 19L10 17M12 19L14 17M5 12L7 10M5 12L7 14M19 12L17 10M19 12L17 14"
            stroke="#FFFFFF"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
        </svg>
      );
    }
    // Luminous soft snow orb
    return (
      <span
        className="block rounded-full bg-white"
        style={{
          width: `${Math.max(6, size * 0.6)}px`,
          height: `${Math.max(6, size * 0.6)}px`,
          boxShadow: "0 0 10px 2px rgba(255, 255, 255, 0.85)",
        }}
      />
    );
  }

  if (effect === "water") {
    if (variant === 2) {
      // Golden Songkran Dok-Khun petal
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 20 20"
          fill="none"
          style={{ filter: "drop-shadow(0 0 5px rgba(245,196,46,0.65))" }}
        >
          <path
            d="M10 2C13.5 5 16 8.5 14 13.5C12.5 17 7.5 17 6 13.5C4 8.5 6.5 5 10 2Z"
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
        style={{ filter: "drop-shadow(0 0 6px rgba(125,211,252,0.85))" }}
      >
        <path
          d="M8 1C8 1 15 9.2 15 14.2C15 18 11.9 21 8 21C4.1 21 1 18 1 14.2C1 9.2 8 1 8 1Z"
          fill="rgba(186, 230, 253, 0.9)"
          stroke="rgba(255, 255, 255, 0.8)"
          strokeWidth="1"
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
        style={{ filter: "drop-shadow(0 0 12px rgba(251,191,36,0.9))" }}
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
          strokeWidth="1"
        />
        <ellipse cx="14" cy="32.5" rx="4.5" ry="2.2" fill="#FEF9C3" />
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
        style={{ filter: "drop-shadow(0 0 5px rgba(253,224,71,0.75))" }}
      >
        <path
          d="M10 1C14 4 17 9 13.5 15C11.5 18.2 7.5 18 5.5 14.5C3.5 11 6 4 10 1Z"
          fill={fill}
        />
      </svg>
    );
  }

  // Default: rich golden sparkles & twinkling bokeh
  if (variant === 0) {
    return (
      <svg
        width={size + 2}
        height={size + 2}
        viewBox="0 0 20 20"
        fill="none"
        style={{ filter: "drop-shadow(0 0 8px rgba(250,204,21,0.9))" }}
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
        background: "radial-gradient(circle, rgba(254,240,138,0.95) 0%, rgba(245,158,11,0.35) 70%, transparent 100%)",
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
 * Rich, prominent festival visual effects layer rendered directly inside the Hero section.
 */
export const HeroFestivalLayer = ({ configOverride }: { configOverride?: ThemeConfig }) => {
  const { themeConfig } = useThemeConfig();
  const cfg = configOverride ?? themeConfig;
  const effect = resolveEffectiveEffect(cfg);

  if (effect === "none") return null;

  const intensity = cfg.effectIntensity ?? "grand";
  const count = COUNT_BY_INTENSITY[intensity].hero;
  const particles = buildParticles(count, 3);
  const isRising = effect === "lanterns";
  const isTwinkle = effect === "sparkles";

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden pointer-events-none z-[5]"
    >
      {/* Subtle festive corner ambient glows */}
      {intensity !== "subtle" && (
        <>
          <div
            className="absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl opacity-35"
            style={{
              background:
                effect === "snow"
                  ? "radial-gradient(circle, rgba(255,255,255,0.65), transparent 70%)"
                  : effect === "water"
                    ? "radial-gradient(circle, rgba(56,189,248,0.65), transparent 70%)"
                    : "radial-gradient(circle, rgba(250,204,21,0.55), transparent 70%)",
            }}
          />
          <div
            className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full blur-3xl opacity-30"
            style={{
              background:
                effect === "lanterns"
                  ? "radial-gradient(circle, rgba(245,158,11,0.7), transparent 70%)"
                  : "radial-gradient(circle, rgba(253,224,71,0.45), transparent 70%)",
            }}
          />
        </>
      )}

      {particles.map((p, idx) => (
        <span
          key={`${effect}-${idx}`}
          className={
            isTwinkle
              ? "absolute animate-festival-twinkle"
              : isRising
                ? "absolute top-0 animate-festival-rise-local"
                : "absolute -top-8 animate-festival-fall-local"
          }
          style={
            {
              left: p.left,
              top: isTwinkle ? p.top : undefined,
              "--drift-duration": isTwinkle ? `${2.6 + (idx % 4) * 0.9}s` : p.duration,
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
 * Full-viewport ambient drift layer so the festival mood carries across the entire page.
 */
export const FestivalAmbientOverlay = () => {
  const { themeConfig } = useThemeConfig();
  const effect = resolveEffectiveEffect(themeConfig);

  if (effect === "none") return null;

  const intensity = themeConfig.effectIntensity ?? "grand";
  const count = COUNT_BY_INTENSITY[intensity].global;
  const particles = buildParticles(count, 41);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
    >
      {particles.map((p, idx) => (
        <span
          key={`global-${effect}-${idx}`}
          className="absolute -top-8 animate-festival-drift"
          style={
            {
              left: p.left,
              "--drift-duration": `${parseFloat(p.duration) + 4}s`,
              "--drift-delay": p.delay,
              "--drift-sway": p.sway,
              "--particle-opacity": Math.min(0.85, p.opacity * 0.85),
            } as CSSProperties
          }
        >
          {renderParticleSvg(effect, Math.max(8, p.size - 2), p.variant)}
        </span>
      ))}
    </div>
  );
};
