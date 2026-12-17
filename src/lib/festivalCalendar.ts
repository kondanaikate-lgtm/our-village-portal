import type { FestivalThemeId } from "@/config/themes";

export interface FestivalScheduleItem {
  id: string;
  name: string;
  preset: FestivalThemeId;
  startDate: Date;
  endDate: Date;
  greetingBefore: (daysLeft: number) => string;
  greetingDuring: string;
}

export interface ActiveFestivalMatch {
  id: string;
  name: string;
  preset: FestivalThemeId;
  startDate: Date;
  endDate: Date;
  daysUntilStart: number; // 0 when ongoing
  greeting: string;
}

export interface UpcomingFestivalInfo {
  id: string;
  name: string;
  preset: FestivalThemeId;
  startDate: Date;
  activatesOn: Date;
  daysUntilStart: number;
}

// Exact Thai Lunar Calendar dates for Loy Krathong (15 ค่ำ เดือน 12) 2025-2035
const LOY_KRATHONG_DATES: Record<number, [number, number]> = {
  2025: [11, 5],
  2026: [11, 24],
  2027: [11, 14],
  2028: [11, 1],
  2029: [11, 20],
  2030: [11, 10],
  2031: [11, 29],
  2032: [11, 17],
  2033: [11, 6],
  2034: [11, 25],
  2035: [11, 14],
};

function startOfLocalDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, days: number): Date {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function diffDays(target: Date, base: Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfLocalDay(target).getTime() - startOfLocalDay(base).getTime()) / msPerDay);
}

export function getFestivalScheduleForYear(year: number): FestivalScheduleItem[] {
  const [loyMonth, loyDay] = LOY_KRATHONG_DATES[year] ?? [11, 15];

  return [
    {
      id: `new-year-early-${year}`,
      name: "เทศกาลปีใหม่",
      preset: "new-year",
      startDate: new Date(year, 0, 1),
      endDate: new Date(year, 0, 3),
      greetingBefore: (n) => `นับถอยหลังอีก ${n} วัน สู่เทศกาลปีใหม่ บ้านแซร์ออ หมู่ที่ 2`,
      greetingDuring: `สวัสดีปีใหม่ พ.ศ. ${year + 543} ขอให้พี่น้องชาวบ้านแซร์ออ ม.2 มีความสุขตลอดปี`,
    },
    {
      id: `songkran-${year}`,
      name: "เทศกาลสงกรานต์ (ปีใหม่ไทย)",
      preset: "songkran",
      startDate: new Date(year, 3, 13),
      endDate: new Date(year, 3, 15),
      greetingBefore: (n) => `อีก ${n} วัน ถึงเทศกาลสงกรานต์ — ร่วมสืบสานประเพณีปีใหม่ไทย บ้านแซร์ออ ม.2`,
      greetingDuring: "สุขสันต์วันสงกรานต์ สืบสานประเพณีไทย รดน้ำดำหัวผู้ใหญ่บ้านแซร์ออ ม.2",
    },
    {
      id: `king-birthday-${year}`,
      name: "วันเฉลิมพระชนมพรรษา (28 กรกฎาคม)",
      preset: "royal-yellow",
      startDate: new Date(year, 6, 28),
      endDate: new Date(year, 6, 28),
      greetingBefore: () => "เนื่องในโอกาสวันเฉลิมพระชนมพรรษา 28 กรกฎาคม — ขอพระองค์ทรงพระเจริญ",
      greetingDuring: "28 กรกฎาคม วันเฉลิมพระชนมพรรษา — ขอพระองค์ทรงพระเจริญ",
    },
    {
      id: `mother-day-${year}`,
      name: "วันแม่แห่งชาติ (12 สิงหาคม)",
      preset: "mother-day",
      startDate: new Date(year, 7, 12),
      endDate: new Date(year, 7, 12),
      greetingBefore: (n) => `อีก ${n} วัน ถึงวันแม่แห่งชาติ 12 สิงหาคม — ด้วยรักและกตัญญู`,
      greetingDuring: "วันแม่แห่งชาติ 12 สิงหาคม — ด้วยรักและกตัญญูแด่คุณแม่ทุกท่าน",
    },
    {
      id: `loy-krathong-${year}`,
      name: "เทศกาลลอยกระทง",
      preset: "loy-krathong",
      startDate: new Date(year, loyMonth - 1, loyDay),
      endDate: new Date(year, loyMonth - 1, loyDay),
      greetingBefore: (n) => `อีก ${n} วัน ถึงวันลอยกระทง — เชิญร่วมสืบสานประเพณีชาวบ้านแซร์ออ ม.2`,
      greetingDuring: "สุขสันต์วันลอยกระทง ร่วมสืบสานประเพณีอันงดงามของชาวบ้านแซร์ออ ม.2",
    },
    {
      id: `father-day-${year}`,
      name: "วันพ่อแห่งชาติ (5 ธันวาคม)",
      preset: "royal-yellow",
      startDate: new Date(year, 11, 5),
      endDate: new Date(year, 11, 5),
      greetingBefore: () => "น้อมสำนึกในพระมหากรุณาธิคุณ เนื่องในวันชาติและวันพ่อแห่งชาติ 5 ธันวาคม",
      greetingDuring: "5 ธันวาคม วันชาติและวันพ่อแห่งชาติ — น้อมสำนึกในพระมหากรุณาธิคุณ",
    },
    {
      id: `christmas-new-year-${year}`,
      name: "เทศกาลคริสต์มาส & ส่งท้ายปีเก่าต้อนรับปีใหม่",
      preset: "new-year",
      startDate: new Date(year, 11, 25),
      endDate: new Date(year + 1, 0, 3),
      greetingBefore: (n) => `อีก ${n} วัน สู่เทศกาลคริสต์มาสและปีใหม่ ชาวบ้านแซร์ออ หมู่ที่ 2`,
      greetingDuring: `สุขสันต์เทศกาลคริสต์มาสและสวัสดีปีใหม่ พ.ศ. ${year + 544} ชาวบ้านแซร์ออ ม.2`,
    },
  ];
}

/**
 * Determines whether a Thai festival theme should automatically activate on `now`,
 * starting `leadDays` before the festival's start date through its end date.
 */
export function resolveAutoFestivalTheme(
  now: Date = new Date(),
  leadDays = 5,
): {
  active: ActiveFestivalMatch | null;
  upcoming: UpcomingFestivalInfo;
} {
  const safeLead = Math.min(30, Math.max(0, Math.round(leadDays)));
  const today = startOfLocalDay(now);
  const year = today.getFullYear();

  // Check current year + next year so late December sees next year's events seamlessly
  const candidates = [
    ...getFestivalScheduleForYear(year),
    ...getFestivalScheduleForYear(year + 1),
  ];

  // 1. Find active festival where (startDate - leadDays) <= today <= endDate
  for (const item of candidates) {
    const windowStart = addDays(item.startDate, -safeLead);
    const windowEnd = startOfLocalDay(item.endDate);
    if (today >= windowStart && today <= windowEnd) {
      const daysUntilStart = Math.max(0, diffDays(item.startDate, today));
      return {
        active: {
          id: item.id,
          name: item.name,
          preset: item.preset,
          startDate: item.startDate,
          endDate: item.endDate,
          daysUntilStart,
          greeting:
            daysUntilStart > 0 ? item.greetingBefore(daysUntilStart) : item.greetingDuring,
        },
        upcoming: {
          id: item.id,
          name: item.name,
          preset: item.preset,
          startDate: item.startDate,
          activatesOn: windowStart,
          daysUntilStart,
        },
      };
    }
  }

  // 2. Otherwise find the next upcoming festival strictly after today
  const next =
    candidates.find((item) => startOfLocalDay(item.startDate) > today) ?? candidates[0];
  const activatesOn = addDays(next.startDate, -safeLead);

  return {
    active: null,
    upcoming: {
      id: next.id,
      name: next.name,
      preset: next.preset,
      startDate: next.startDate,
      activatesOn,
      daysUntilStart: Math.max(0, diffDays(next.startDate, today)),
    },
  };
}
