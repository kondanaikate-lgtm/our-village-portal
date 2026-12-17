export type FestivalThemeId =
  | "purple-gold"
  | "navy-gold"
  | "new-year"
  | "songkran"
  | "loy-krathong"
  | "royal-yellow"
  | "mother-day"
  | "mourning";

export type FestiveEffectType = "none" | "snow" | "sparkles" | "water" | "lanterns" | "petals";

export type EffectStyleChoice = "auto" | FestiveEffectType;

export type EffectIntensity = "subtle" | "normal" | "grand";

export interface FestivalThemeDefinition {
  id: FestivalThemeId;
  name: string;
  subtitle: string;
  seasonHint: string;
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
  heroTintFollowTheme: boolean;
  heroOverlayOpacity: number; // 0 - 95
}

export const FESTIVAL_THEMES: Record<FestivalThemeId, FestivalThemeDefinition> = {
  "purple-gold": {
    id: "purple-gold",
    name: "ม่วง-ทอง (ค่าเริ่มต้น)",
    subtitle: "ภูมิฐาน ทันสมัย เอกลักษณ์ประจำหมู่บ้านแซร์ออ ม.2",
    seasonHint: "ใช้งานทั่วไปตลอดปี",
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
    defaultGreeting: "สวัสดีปีใหม่ ขอให้พี่น้องชาวบ้านแซร์ออ หมู่ที่ 2 มีความสุข สุขภาพแข็งแรงตลอดปี",
    defaultEffect: "snow",
    swatches: {
      primary: "#8A1C2D",
      accent: "#E8B931",
      surface: "#FDF9F5",
    },
  },
  songkran: {
    id: "songkran",
    name: "เทศกาลสงกรานต์",
    subtitle: "สดชื่นเย็นสบาย โทนฟ้าคราม-ทอง + หยดน้ำและดอกคูนปลิว",
    seasonHint: "เมษายน",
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
    subtitle: "งดงามยามค่ำคืน โทนน้ำเงินคราม-ทอง + โคมลอยเรืองแสงลอยขึ้นฟ้า",
    seasonHint: "พฤศจิกายน",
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
    subtitle: "เทิดพระเกียรติสง่างาม โทนเหลืองทอง + กลีบดอกไม้สีทองปลิว",
    seasonHint: "กรกฎาคม / ธันวาคม",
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
    subtitle: "อ่อนโยนงดงาม โทนฟ้าวันแม่-ทอง + กลีบดอกมะลิปลิว",
    seasonHint: "สิงหาคม",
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
  heroTintFollowTheme: true,
  heroOverlayOpacity: 78,
};
