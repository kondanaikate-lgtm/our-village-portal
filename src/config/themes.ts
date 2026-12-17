export type FestivalThemeId =
  | "purple-gold"
  | "navy-gold"
  | "new-year"
  | "songkran"
  | "loy-krathong"
  | "royal-yellow"
  | "mother-day"
  | "mourning";

export type FestiveEffectType =
  | "none"
  | "snow"
  | "blizzard"
  | "sparkles"
  | "fireworks"
  | "confetti"
  | "water"
  | "lanterns"
  | "petals"
  | "sakura"
  | "hearts"
  | "leaves";

export type EffectStyleChoice = "auto" | FestiveEffectType;

export type EffectIntensity = "subtle" | "normal" | "grand";

export type EffectPlacement = "behind-content" | "full-overlay" | "hero-only";

export type TickerSpeed = "slow" | "normal" | "fast";

export type TickerTone = "gold" | "urgent" | "primary";

export interface EffectStyleMeta {
  id: EffectStyleChoice;
  label: string;
  description: string;
}

export const EFFECT_STYLE_LIST: EffectStyleMeta[] = [
  { id: "auto", label: "อัตโนมัติตามธีมเทศกาล", description: "เปลี่ยนเอฟเฟกต์ตามธีมที่เลือกอัตโนมัติ" },
  { id: "snow", label: "หิมะตกเด่นชัด", description: "เกล็ดหิมะ 6 แฉก + ก้อนหิมะเรืองแสงโปรยปราย" },
  { id: "blizzard", label: "พายุหิมะหนาจัดเต็ม", description: "หิมะตกหนาแน่นอลังการ เห็นชัดทุกมุมจอ" },
  { id: "sparkles", label: "ละอองดาวแสงทอง", description: "ประกายดาวและโบเก้สีทองระยิบระยับ" },
  { id: "fireworks", label: "พลุและประกายไฟเฉลิมฉลอง", description: "แสงพลุสีทอง-แดง-ฟ้า แตกประกายสดใส" },
  { id: "confetti", label: "สายรุ้งคอนเฟตติงานรื่นเริง", description: "กระดาษสีและริบบิ้นงานฉลองปลิวสวย" },
  { id: "lanterns", label: "โคมลอยยี่เป็งเรืองแสง", description: "โคมไฟสีทองอบอุ่นลอยขึ้นฟ้าอย่างงดงาม" },
  { id: "water", label: "หยดน้ำสงกรานต์ & ดอกคูน", description: "หยดน้ำฟ้าใสคู่กลีบดอกราชพฤกษ์สีทอง" },
  { id: "petals", label: "กลีบดอกไม้ทอง / ดอกมะลิ", description: "กลีบดอกไม้สีทองและสีขาวลอยนุ่มนวล" },
  { id: "sakura", label: "กลีบชมพูกัลปพฤกษ์ / ซากุระ", description: "กลีบดอกไม้สีชมพูอ่อนหวานสดใส" },
  { id: "hearts", label: "หัวใจอบอุ่น", description: "ดวงใจสีชมพู-ทอง ลอยขึ้นอย่างอ่อนโยน" },
  { id: "leaves", label: "ใบไม้ทองร่วงโรย", description: "ใบไม้สีทองและอำพันปลิวรับลมหนาว" },
  { id: "none", label: "ปิดเอฟเฟกต์", description: "ไม่แสดงเอฟเฟกต์เคลื่อนไหว" },
];

export interface FestivalThemeDefinition {
  id: FestivalThemeId;
  name: string;
  subtitle: string;
  seasonHint: string;
  frameName: string;
  defaultGreeting: string;
  defaultEffect: FestiveEffectType;
  swatches: {
    primary: string;
    accent: string;
    surface: string;
  };
}

export interface ThemeConfig {
  preset: FestivalThemeId;
  showGreetingRibbon: boolean;
  greetingText: string;
  showFestiveEffect: boolean;
  effectStyle: EffectStyleChoice;
  effectIntensity: EffectIntensity;
  effectPlacement: EffectPlacement;
  showFestiveFrame: boolean;
  heroTintFollowTheme: boolean;
  heroOverlayOpacity: number; // 0 - 95
  // Scrolling Announcement Ticker (ข้อความประกาศวิ่ง)
  tickerEnabled: boolean;
  tickerMessages: string[];
  tickerSpeed: TickerSpeed;
  tickerTone: TickerTone;
  // Automatic Festival Theme Scheduler (เปลี่ยนธีมอัตโนมัติตามปฏิทินเทศกาล)
  autoFestivalEnabled: boolean;
  autoFestivalLeadDays: number; // default: 5 days before festival
}

export const FESTIVAL_THEMES: Record<FestivalThemeId, FestivalThemeDefinition> = {
  "purple-gold": {
    id: "purple-gold",
    name: "ม่วง-ทอง (ค่าเริ่มต้น)",
    subtitle: "ภูมิฐาน ทันสมัย เอกลักษณ์ประจำหมู่บ้านแซร์ออ ม.2",
    seasonHint: "ใช้งานทั่วไปตลอดปี",
    frameName: "กรอบลายกนกทองไทย",
    defaultGreeting: "",
    defaultEffect: "sparkles",
    swatches: {
      primary: "#582482",
      accent: "#E5AD2E",
      surface: "#FCF9F4",
    },
  },
  "navy-gold": {
    id: "navy-gold",
    name: "น้ำเงินกรมท่า-ทอง",
    subtitle: "สุภาพเป็นทางการ สไตล์หน่วยงานท้องถิ่น",
    seasonHint: "งานพิธี / ประชุมทางการ",
    frameName: "กรอบทองราชการ",
    defaultGreeting: "",
    defaultEffect: "sparkles",
    swatches: {
      primary: "#14355C",
      accent: "#E0AB32",
      surface: "#FAF8F5",
    },
  },
  "new-year": {
    id: "new-year",
    name: "ปีใหม่ / คริสต์มาส",
    subtitle: "อบอุ่นเฉลิมฉลอง โทนแดงเบอร์กันดี-ทอง + หิมะตกจัดเต็ม",
    seasonHint: "ธันวาคม – มกราคม",
    frameName: "กรอบกิ่งสน โบว์ทอง และเกล็ดหิมะ",
    defaultGreeting: "สวัสดีปีใหม่ ขอให้พี่น้องชาวบ้านแซร์ออ หมู่ที่ 2 มีความสุข สุขภาพแข็งแรงตลอดปี",
    defaultEffect: "blizzard",
    swatches: {
      primary: "#8A1C2D",
      accent: "#E8B931",
      surface: "#FDF9F5",
    },
  },
  songkran: {
    id: "songkran",
    name: "เทศกาลสงกรานต์",
    subtitle: "สดชื่นเย็นสบาย โทนฟ้าคราม-ทอง + หยดน้ำและช่อดอกคูน",
    seasonHint: "เมษายน",
    frameName: "กรอบช่อดอกคูนสีทอง & ลายคลื่นน้ำสงกรานต์",
    defaultGreeting: "สุขสันต์วันสงกรานต์ สืบสานประเพณีไทย รดน้ำดำหัวผู้ใหญ่บ้านแซร์ออ ม.2",
    defaultEffect: "water",
    swatches: {
      primary: "#0E6B8A",
      accent: "#F0B429",
      surface: "#F5FBFD",
    },
  },
  "loy-krathong": {
    id: "loy-krathong",
    name: "เทศกาลลอยกระทง",
    subtitle: "งดงามยามค่ำคืน โทนน้ำเงินคราม-ทอง + โคมลอยเรืองแสง",
    seasonHint: "พฤศจิกายน",
    frameName: "กรอบโคมยี่เป็ง & กลีบบัวกระทงทอง",
    defaultGreeting: "สุขสันต์วันลอยกระทง ร่วมสืบสานประเพณีอันงดงามของชาวบ้านแซร์ออ",
    defaultEffect: "lanterns",
    swatches: {
      primary: "#1C2957",
      accent: "#F5B82E",
      surface: "#F8F8FC",
    },
  },
  "royal-yellow": {
    id: "royal-yellow",
    name: "วันพ่อ / วันสำคัญ (เหลือง-ทอง)",
    subtitle: "เทิดพระเกียรติสง่างาม โทนเหลืองทอง + กลีบดอกไม้ทอง",
    seasonHint: "กรกฎาคม / ธันวาคม",
    frameName: "กรอบพวงมาลัยดอกดาวเรืองทอง",
    defaultGreeting: "น้อมสำนึกในพระมหากรุณาธิคุณ และขอพระองค์ทรงพระเจริญ",
    defaultEffect: "petals",
    swatches: {
      primary: "#7D5808",
      accent: "#F2C12E",
      surface: "#FDFBF4",
    },
  },
  "mother-day": {
    id: "mother-day",
    name: "วันแม่แห่งชาติ (ฟ้า-ทอง)",
    subtitle: "อ่อนโยนงดงาม โทนฟ้าวันแม่-ทอง + พวงมาลัยดอกมะลิ",
    seasonHint: "สิงหาคม",
    frameName: "กรอบพวงมาลัยดอกมะลิ & ริบบิ้นฟ้า",
    defaultGreeting: "วันแม่แห่งชาติ 12 สิงหาคม — ด้วยรักและกตัญญูแด่คุณแม่ทุกท่าน",
    defaultEffect: "petals",
    swatches: {
      primary: "#195FA8",
      accent: "#E5B43C",
      surface: "#F5FAFE",
    },
  },
  mourning: {
    id: "mourning",
    name: "ไว้อาลัย / สำรวม",
    subtitle: "สุภาพสำรวม โทนขาว-ดำ-เทาเข้มทั้งเว็บไซต์",
    seasonHint: "ช่วงเวลาแสดงความอาลัย",
    frameName: "กรอบสุภาพริบบิ้นไว้อาลัย",
    defaultGreeting: "ด้วยความอาลัยอย่างยิ่ง — หมู่บ้านแซร์ออ หมู่ที่ 2",
    defaultEffect: "none",
    swatches: {
      primary: "#26282B",
      accent: "#9CA3AF",
      surface: "#F7F7F8",
    },
  },
};

export const FESTIVAL_THEME_LIST: FestivalThemeDefinition[] = Object.values(FESTIVAL_THEMES);

export function isFestivalThemeId(value: unknown): value is FestivalThemeId {
  return typeof value === "string" && value in FESTIVAL_THEMES;
}

export function resolveEffectiveEffect(config: ThemeConfig): FestiveEffectType {
  if (!config.showFestiveEffect) return "none";
  if (config.effectStyle && config.effectStyle !== "auto") {
    return config.effectStyle;
  }
  return (FESTIVAL_THEMES[config.preset] ?? FESTIVAL_THEMES["purple-gold"]).defaultEffect;
}

export const DEFAULT_THEME_CONFIG: ThemeConfig = {
  preset: "purple-gold",
  showGreetingRibbon: false,
  greetingText: "",
  showFestiveEffect: true,
  effectStyle: "auto",
  effectIntensity: "grand",
  effectPlacement: "behind-content",
  showFestiveFrame: true,
  heroTintFollowTheme: true,
  heroOverlayOpacity: 78,
  tickerEnabled: true,
  tickerMessages: [
    "ยินดีต้อนรับสู่เว็บไซต์ทางการ หมู่บ้านแซร์ออ หมู่ที่ 2 ต.แซร์ออ อ.วัฒนานคร จ.สระแก้ว",
    "แจ้งปัญหาไฟฟ้า ประปา ถนน หรือส่งเรื่องถึงผู้ใหญ่บ้านได้ตลอด 24 ชม. ที่เมนู แจ้งเหตุ / ร้องเรียน",
  ],
  tickerSpeed: "normal",
  tickerTone: "gold",
  autoFestivalEnabled: false,
  autoFestivalLeadDays: 5,
};
