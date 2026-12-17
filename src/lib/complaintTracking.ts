export type ComplaintStatus = "pending" | "in_progress" | "resolved" | "rejected";

const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTrackingCode(now: Date = new Date()): string {
  const thaiYear = now.getFullYear() + 543;
  let suffix = "";

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(6);
    crypto.getRandomValues(bytes);
    for (let i = 0; i < 6; i++) {
      suffix += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
  } else {
    for (let i = 0; i < 6; i++) {
      suffix += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
  }

  return `MU2-${thaiYear}-${suffix}`;
}

export function normalizeTrackingCode(input: string): string {
  return input
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export interface ComplaintStatusInfo {
  label: string;
  description: string;
  step: 1 | 2 | 3 | 0;
  badgeClass: string;
}

export function formatComplaintStatus(status: ComplaintStatus): ComplaintStatusInfo {
  switch (status) {
    case "pending":
      return {
        label: "รับเรื่องแล้ว / รอดำเนินการ",
        description: "เรื่องของท่านเข้าสู่ระบบแล้ว ผู้ใหญ่บ้านและเจ้าหน้าที่จะตรวจสอบโดยเร็ว",
        step: 1,
        badgeClass: "bg-secondary text-secondary-foreground border-border",
      };
    case "in_progress":
      return {
        label: "กำลังดำเนินการแก้ไข",
        description: "เจ้าหน้าที่กำลังลงพื้นที่หรือดำเนินการแก้ไขปัญหาตามที่แจ้ง",
        step: 2,
        badgeClass: "bg-accent text-accent-foreground border-0",
      };
    case "resolved":
      return {
        label: "ดำเนินการแก้ไขเรียบร้อยแล้ว",
        description: "เรื่องร้องเรียนได้รับการแก้ไขเสร็จสิ้นแล้ว ขอบคุณที่ร่วมดูแลชุมชน",
        step: 3,
        badgeClass: "bg-success text-success-foreground border-0",
      };
    case "rejected":
      return {
        label: "ยกเลิก / ไม่สามารถดำเนินการได้",
        description: "กรุณาดูหมายเหตุจากเจ้าหน้าที่ด้านล่าง หรือติดต่อผู้ใหญ่บ้านโดยตรง",
        step: 0,
        badgeClass: "bg-destructive text-destructive-foreground border-0",
      };
  }
}
