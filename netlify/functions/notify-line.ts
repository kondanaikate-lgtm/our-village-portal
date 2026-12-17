// Netlify Function: Sends complaint/urgent alerts to the village headman or committee LINE group
// using the official LINE Messaging API (Push Message).
// Configure LINE_CHANNEL_ACCESS_TOKEN and LINE_TARGET_ID in Netlify Site Environment Variables.

declare const Netlify: {
  env: {
    get: (key: string) => string | undefined;
  };
};

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  const token = Netlify.env.get("LINE_CHANNEL_ACCESS_TOKEN");
  const targetId = Netlify.env.get("LINE_TARGET_ID");

  if (!token || !targetId) {
    return new Response(JSON.stringify({ skipped: true, reason: "LINE env vars not configured" }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = (await req.json()) as { message?: unknown };
    const text = typeof body?.message === "string" ? body.message.trim().slice(0, 1000) : "";
    if (!text) {
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const res = await fetch("https://api.line.me/v2/bot/message/push", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        to: targetId,
        messages: [{ type: "text", text }],
      }),
    });

    if (!res.ok) {
      return new Response(JSON.stringify({ ok: false, status: res.status }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Invalid request" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
