import { SITE_INFO } from "@/config/site";
import { parsePortalArrayJson } from "@/lib/portalJson";

export type VillageStatIcon = "home" | "users" | "map" | "sprout" | "award" | "building";

export interface VillageStatItem {
  id: string;
  label: string;
  value: string;
  unit: string;
  icon: VillageStatIcon;
}

export type EmergencyCategory = "headman" | "police" | "medical" | "fire" | "utility" | "disaster";

export interface EmergencyContactItem {
  id: string;
  name: string;
  phone: string;
  note: string;
  category: EmergencyCategory;
}

export const DEFAULT_VILLAGE_STATS: VillageStatItem[] = [
  {
    id: "stat-1",
    label: "พื้นที่ตั้งหมู่บ้าน",
    value: "หมู่ที่ 2",
    unit: "ต.แซร์ออ อ.วัฒนานคร",
    icon: "map",
  },
  {
    id: "stat-2",
    label: "รหัสไปรษณีย์",
    value: "27160",
    unit: "จังหวัดสระแก้ว",
    icon: "building",
  },
  {
    id: "stat-3",
    label: "คณะทำงานหมู่บ้าน",
    value: "ดูแลใกล้ชิด",
    unit: "ผู้ใหญ่บ้านและคณะกรรมการ",
    icon: "users",
  },
  {
    id: "stat-4",
    label: "เศรษฐกิจชุมชน",
    value: "เกษตร & OTOP",
    unit: "ภูมิปัญญาท้องถิ่นบ้านแซร์ออ",
    icon: "sprout",
  },
];

export const DEFAULT_EMERGENCY_CONTACTS: EmergencyContactItem[] = [
  {
    id: "em-1",
    name: "ผู้ใหญ่บ้าน หมู่ที่ 2",
    phone: SITE_INFO.headman.phone,
    note: SITE_INFO.headman.name,
    category: "headman",
  },
  {
    id: "em-2",
    name: "เจ็บป่วยฉุกเฉิน / กู้ชีพ",
    phone: "1669",
    note: "สถาบันการแพทย์ฉุกเฉิน 24 ชม.",
    category: "medical",
  },
  {
    id: "em-3",
    name: "แจ้งเหตุด่วนเหตุร้าย",
    phone: "191",
    note: "สถานีตำรวจ / เหตุด่วน 24 ชม.",
    category: "police",
  },
  {
    id: "em-4",
    name: "แจ้งเหตุเพลิงไหม้ / ดับเพลิง",
    phone: "199",
    note: "ศูนย์ป้องกันและบรรเทาสาธารณภัย",
    category: "fire",
  },
  {
    id: "em-5",
    name: "ไฟฟ้าขัดข้อง (กฟภ. PEA)",
    phone: "1129",
    note: "แจ้งไฟดับ เสาไฟฟ้าชำรุด 24 ชม.",
    category: "utility",
  },
  {
    id: "em-6",
    name: "สายด่วนนิรภัย ปภ.",
    phone: "1784",
    note: "แจ้งอุทกภัย วาตภัย ภัยพิบัติ",
    category: "disaster",
  },
];

export const VILLAGE_EXTRA_CONFIG_KEYS = {
  stats: "site-stats-config",
  emergency: "site-emergency-config",
} as const;

export function normalizeVillageStats(raw: string | null | undefined): VillageStatItem[] {
  const arr = parsePortalArrayJson<Partial<VillageStatItem>>(raw, DEFAULT_VILLAGE_STATS);
  const valid = arr
    .filter((s) => typeof s?.label === "string" && typeof s?.value === "string")
    .map((s, idx) => ({
      id: typeof s.id === "string" && s.id ? s.id : `stat-${idx + 1}`,
      label: s.label!.trim(),
      value: s.value!.trim(),
      unit: typeof s.unit === "string" ? s.unit.trim() : "",
      icon: (["home", "users", "map", "sprout", "award", "building"].includes(String(s.icon))
        ? s.icon
        : "home") as VillageStatIcon,
    }));
  return valid.length > 0 ? valid : DEFAULT_VILLAGE_STATS;
}

export function normalizeEmergencyContacts(
  raw: string | null | undefined,
): EmergencyContactItem[] {
  const arr = parsePortalArrayJson<Partial<EmergencyContactItem>>(raw, DEFAULT_EMERGENCY_CONTACTS);
  const valid = arr
    .filter((c) => typeof c?.name === "string" && typeof c?.phone === "string")
    .map((c, idx) => ({
      id: typeof c.id === "string" && c.id ? c.id : `em-${idx + 1}`,
      name: c.name!.trim(),
      phone: c.phone!.trim(),
      note: typeof c.note === "string" ? c.note.trim() : "",
      category: (["headman", "police", "medical", "fire", "utility", "disaster"].includes(
        String(c.category),
      )
        ? c.category
        : "disaster") as EmergencyCategory,
    }));
  return valid.length > 0 ? valid : DEFAULT_EMERGENCY_CONTACTS;
}
