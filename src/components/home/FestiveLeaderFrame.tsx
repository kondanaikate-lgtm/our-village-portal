import type { FestivalThemeId } from "@/config/themes";

interface FestiveLeaderFrameProps {
  preset: FestivalThemeId;
  enabled: boolean;
}

/**
 * Bespoke ornamental SVG frame overlays tailored for each Thai festival & civic theme.
 * Pointer-events-none so all buttons inside the portrait card stay 100% interactive.
 */
export const FestiveLeaderFrame = ({ preset, enabled }: FestiveLeaderFrameProps) => {
  if (!enabled) return null;

  if (preset === "songkran") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
        {/* Shimmering Songkran turquoise & gold inner border */}
        <div className="absolute inset-0 rounded-[1.5rem] ring-2 ring-inset ring-sky-300/70" />

        {/* Top-left cascading golden Dok-Khun (ราชพฤกษ์ / ดอกคูน) garland */}
        <svg
          className="absolute -top-3 -left-3 w-28 h-28 sm:w-32 sm:h-32 drop-shadow-md"
          viewBox="0 0 140 140"
          fill="none"
        >
          {/* Green branch arch */}
          <path
            d="M8 58C18 22 48 8 118 14"
            stroke="#15803D"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M22 36C12 52 10 74 14 96" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          {/* Golden Dok-Khun blossom clusters */}
          {[
            [26, 26, 8],
            [42, 18, 9],
            [60, 16, 8],
            [78, 17, 7],
            [95, 19, 6],
            [18, 44, 8],
            [16, 60, 7],
            [17, 76, 6],
            [36, 36, 7],
            [52, 32, 6],
            [28, 52, 6],
            [15, 92, 5],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? "#FACC15" : "#FDE047"} />
              <circle cx={cx} cy={cy} r={r * 0.42} fill="#EA580C" opacity="0.7" />
            </g>
          ))}
          {/* Sparkling water droplets */}
          <path d="M56 50C56 50 62 58 62 62C62 65.3 59.3 68 56 68C52.7 68 50 65.3 50 62C50 58 56 50 56 50Z" fill="#38BDF8" />
          <path d="M36 74C36 74 40 79.5 40 82.5C40 84.7 38.2 86.5 36 86.5C33.8 86.5 32 84.7 32 82.5C32 79.5 36 74 36 74Z" fill="#7DD3FC" />
        </svg>

        {/* Top-right mirrored Dok-Khun & water splash */}
        <svg
          className="absolute -top-3 -right-3 w-28 h-28 sm:w-32 sm:h-32 drop-shadow-md scale-x-[-1]"
          viewBox="0 0 140 140"
          fill="none"
        >
          <path
            d="M8 58C18 22 48 8 118 14"
            stroke="#15803D"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path d="M22 36C12 52 10 74 14 96" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
          {[
            [26, 26, 8],
            [42, 18, 9],
            [60, 16, 8],
            [78, 17, 7],
            [95, 19, 6],
            [18, 44, 8],
            [16, 60, 7],
            [17, 76, 6],
            [36, 36, 7],
            [52, 32, 6],
          ].map(([cx, cy, r], i) => (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill={i % 2 === 0 ? "#FACC15" : "#FDE047"} />
              <circle cx={cx} cy={cy} r={r * 0.42} fill="#EA580C" opacity="0.7" />
            </g>
          ))}
          <path d="M56 50C56 50 62 58 62 62C62 65.3 59.3 68 56 68C52.7 68 50 65.3 50 62C50 58 56 50 56 50Z" fill="#38BDF8" />
        </svg>

        {/* Top center Songkran Water Crest */}
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-500 text-white border-2 border-yellow-300 px-3.5 py-0.5 text-[11px] font-display font-bold shadow-lg whitespace-nowrap">
          สวัสดีวันสงกรานต์
        </div>
      </div>
    );
  }

  if (preset === "new-year") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
        <div className="absolute inset-0 rounded-[1.5rem] ring-2 ring-inset ring-yellow-300/80" />
        {/* Top Festive Pine Bough + Golden Bow + Holly Berries */}
        <svg
          className="absolute -top-4 left-1/2 -translate-x-1/2 w-[92%] max-w-[320px] h-16 drop-shadow-lg"
          viewBox="0 0 320 68"
          fill="none"
        >
          <path d="M24 22Q95 6 160 22Q225 6 296 22" stroke="#166534" strokeWidth="10" strokeLinecap="round" />
          <path d="M36 24Q100 12 160 24Q220 12 284 24" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" strokeDasharray="8 6" />
          {/* Crimson berries */}
          <circle cx="72" cy="18" r="5" fill="#DC2626" />
          <circle cx="82" cy="24" r="4.5" fill="#EF4444" />
          <circle cx="248" cy="18" r="5" fill="#DC2626" />
          <circle cx="238" cy="24" r="4.5" fill="#EF4444" />
          {/* Center Golden Bow */}
          <path d="M160 22L134 10C126 16 126 28 134 34L160 22Z" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <path d="M160 22L186 10C194 16 194 28 186 34L160 22Z" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <path d="M156 26L144 54L156 48L160 26Z" fill="#EAB308" />
          <path d="M164 26L176 54L164 48L160 26Z" fill="#EAB308" />
          <circle cx="160" cy="22" r="7" fill="#FEF08A" stroke="#B45309" strokeWidth="1.5" />
          {/* Corner stars */}
          <path d="M30 14L33 21L40 24L33 27L30 34L27 27L20 24L27 21L30 14Z" fill="#FFFFFF" />
          <path d="M290 14L293 21L300 24L293 27L290 34L287 27L280 24L287 21L290 14Z" fill="#FFFFFF" />
        </svg>
      </div>
    );
  }

  if (preset === "loy-krathong") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
        <div className="absolute inset-0 rounded-[1.5rem] ring-2 ring-inset ring-amber-300/75" />
        {/* Top-left & Top-right Glowing Hanging Lanterns */}
        {[true, false].map((isLeft, idx) => (
          <svg
            key={idx}
            className={`absolute -top-3 ${isLeft ? "-left-2" : "-right-2"} w-14 h-20 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]`}
            viewBox="0 0 56 80"
            fill="none"
          >
            <line x1="28" y1="0" x2="28" y2="14" stroke="#FDE68A" strokeWidth="2" />
            <rect x="14" y="14" width="28" height="38" rx="14" fill="url(#loyLantern)" stroke="#FEF08A" strokeWidth="1.5" />
            <rect x="20" y="52" width="16" height="4" rx="2" fill="#B45309" />
            <line x1="24" y1="56" x2="22" y2="72" stroke="#FACC15" strokeWidth="2" />
            <line x1="28" y1="56" x2="28" y2="75" stroke="#FEF08A" strokeWidth="2" />
            <line x1="32" y1="56" x2="34" y2="72" stroke="#FACC15" strokeWidth="2" />
            <defs>
              <radialGradient id="loyLantern" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#FEF9C3" />
                <stop offset="55%" stopColor="#F59E0B" />
                <stop offset="100%" stopColor="#92400E" />
              </radialGradient>
            </defs>
          </svg>
        ))}
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-indigo-900 via-amber-500 to-indigo-900 text-amber-50 border border-amber-300 px-3.5 py-0.5 text-[11px] font-display font-bold shadow-lg whitespace-nowrap">
          สืบสานประเพณีลอยกระทง
        </div>
      </div>
    );
  }

  if (preset === "mother-day") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
        <div className="absolute inset-0 rounded-[1.5rem] ring-2 ring-inset ring-sky-200/80" />
        {/* Top Jasmine & Sky-blue Ribbon Garland */}
        <svg
          className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-60 h-14 drop-shadow-md"
          viewBox="0 0 240 56"
          fill="none"
        >
          <path d="M18 22Q120 4 222 22" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
          {[36, 62, 88, 120, 152, 178, 204].map((x, i) => (
            <g key={i} transform={`translate(${x}, ${i === 3 ? 13 : 18})`}>
              <circle cx="0" cy="-5" r="4" fill="#FFFFFF" />
              <circle cx="5" cy="0" r="4" fill="#FFFFFF" />
              <circle cx="0" cy="5" r="4" fill="#FFFFFF" />
              <circle cx="-5" cy="0" r="4" fill="#FFFFFF" />
              <circle cx="0" cy="0" r="3" fill="#FDE047" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  if (preset === "mourning") {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
        <div className="absolute inset-0 rounded-[1.5rem] ring-2 ring-inset ring-zinc-300/60" />
      </div>
    );
  }

  // Default: Royal Thai Kanok Gold Filigree Frame (purple-gold, navy-gold, royal-yellow)
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-visible">
      <div className="absolute inset-0 rounded-[1.5rem] ring-2 ring-inset ring-accent/70" />
      {/* 4 Thai Golden Kanok Corner Ornaments */}
      {[
        "top-1.5 left-1.5",
        "top-1.5 right-1.5 scale-x-[-1]",
        "bottom-1.5 left-1.5 scale-y-[-1]",
        "bottom-1.5 right-1.5 scale-x-[-1] scale-y-[-1]",
      ].map((pos, idx) => (
        <svg
          key={idx}
          className={`absolute ${pos} w-11 h-11 drop-shadow-[0_0_6px_rgba(245,196,46,0.65)]`}
          viewBox="0 0 48 48"
          fill="none"
        >
          <path
            d="M4 40V14C4 8.5 8.5 4 14 4H40"
            stroke="url(#kanokGold)"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M10 30C10 17 17 10 30 10C22 14 14 22 10 30Z"
            fill="url(#kanokGold)"
            opacity="0.9"
          />
          <circle cx="11" cy="11" r="2.6" fill="#FEF08A" />
          <defs>
            <linearGradient id="kanokGold" x1="4" y1="4" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F5B82E" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>
        </svg>
      ))}
      {/* Subtle Top Royal Gold Crest */}
      <svg
        className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-7 drop-shadow-md"
        viewBox="0 0 96 28"
        fill="none"
      >
        <path
          d="M8 20C24 20 34 14 48 4C62 14 72 20 88 20C74 22 62 22 48 16C34 22 22 22 8 20Z"
          fill="url(#crestGold)"
        />
        <circle cx="48" cy="12" r="3" fill="#FEF9C3" />
        <defs>
          <linearGradient id="crestGold" x1="8" y1="4" x2="88" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D99B1E" />
            <stop offset="50%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#D99B1E" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
