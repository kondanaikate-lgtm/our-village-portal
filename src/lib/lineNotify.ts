export interface ComplaintLinePayload {
  trackingCode: string;
  category: string;
  subject: string;
  reporterName: string;
  location?: string | null;
}

export function formatComplaintLineMessage(payload: ComplaintLinePayload): string {
  const lines = [
    "[แจ้งเรื่องร้องเรียนใหม่ — หมู่บ้านแซร์ออ ม.2]",
    `รหัสติดตาม: ${payload.trackingCode}`,
    `หมวดหมู่: ${payload.category}`,
    `หัวข้อ: ${payload.subject}`,
    `ผู้แจ้ง: ${payload.reporterName}`,
  ];
  if (payload.location?.trim()) {
    lines.push(`สถานที่: ${payload.location.trim()}`);
  }
  return lines.join("\n");
}

/**
 * Best-effort notification to the Netlify Function `/.netlify/functions/notify-line`.
 * Never throws or blocks citizen form submission when running locally or when LINE env vars are unset.
 */
export async function sendComplaintLineAlert(payload: ComplaintLinePayload): Promise<void> {
  try {
    await fetch("/.netlify/functions/notify-line", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "complaint",
        message: formatComplaintLineMessage(payload),
        trackingCode: payload.trackingCode,
      }),
    });
  } catch {
    // Silent best-effort when running in local dev without Netlify Functions
  }
}
