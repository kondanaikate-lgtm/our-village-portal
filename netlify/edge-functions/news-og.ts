// Netlify Edge Function: Injects Open Graph & Twitter meta tags for /news/:slug
// when social media crawlers (LINE, Facebook, X, Discord, Telegram, WhatsApp) fetch a shared news link.
// Reads Supabase credentials strictly from Netlify environment variables (never hardcoded).

interface NetlifyContext {
  next: () => Promise<Response>;
}

declare const Netlify: {
  env: {
    get: (key: string) => string | undefined;
  };
};

const CRAWLER_UA =
  /facebookexternalhit|Facebot|Twitterbot|Line|LINE|WhatsApp|TelegramBot|Discordbot|LinkedInBot|Slackbot|Pinterest|Googlebot/i;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function decodeSlug(raw: string): string {
  let current = raw.trim();
  for (let i = 0; i < 2; i++) {
    if (!current.includes("%")) break;
    try {
      const next = decodeURIComponent(current);
      if (next === current) break;
      current = next;
    } catch {
      break;
    }
  }
  return current.replace(/^\/+|\/+$/g, "").trim().normalize("NFC");
}

function upsertMeta(html: string, attrName: "property" | "name", key: string, content: string): string {
  const safe = escapeHtml(content);
  const pattern = new RegExp(
    `<meta[^>]*${attrName}=["']${key}["'][^>]*>`,
    "i",
  );
  const tag = `<meta ${attrName}="${key}" content="${safe}" />`;
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace("</head>", `  ${tag}\n  </head>`);
}

export default async function handler(request: Request, context: NetlifyContext): Promise<Response> {
  const ua = request.headers.get("user-agent") ?? "";
  if (!CRAWLER_UA.test(ua)) {
    return context.next();
  }

  const supabaseUrl =
    Netlify.env.get("VITE_SUPABASE_URL") ?? Netlify.env.get("SUPABASE_URL");
  const supabaseKey =
    Netlify.env.get("VITE_SUPABASE_PUBLISHABLE_KEY") ??
    Netlify.env.get("SUPABASE_ANON_KEY");

  if (!supabaseUrl || !supabaseKey) {
    return context.next();
  }

  const url = new URL(request.url);
  const match = url.pathname.match(/^\/news\/(.+)$/);
  if (!match?.[1]) {
    return context.next();
  }

  const slug = decodeSlug(match[1]);
  if (!slug) {
    return context.next();
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/news?select=title,excerpt,thumbnail_url,slug&is_published=eq.true&slug=eq.${encodeURIComponent(slug)}&limit=1`;
    const apiRes = await fetch(endpoint, {
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        Accept: "application/json",
      },
    });

    if (!apiRes.ok) {
      return context.next();
    }

    const rows = (await apiRes.json()) as Array<{
      title: string;
      excerpt: string | null;
      thumbnail_url: string | null;
      slug: string;
    }>;

    const article = rows?.[0];
    if (!article) {
      return context.next();
    }

    const response = await context.next();
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      return response;
    }

    let html = await response.text();
    const fullTitle = `${article.title} | หมู่บ้านแซร์ออ หมู่ที่ 2`;
    const description = article.excerpt?.trim() || article.title;
    const canonicalUrl = `${url.origin}/news/${encodeURIComponent(article.slug)}`;

    html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(fullTitle)}</title>`);
    html = upsertMeta(html, "name", "description", description);
    html = upsertMeta(html, "property", "og:type", "article");
    html = upsertMeta(html, "property", "og:title", article.title);
    html = upsertMeta(html, "property", "og:description", description);
    html = upsertMeta(html, "property", "og:url", canonicalUrl);
    html = upsertMeta(html, "name", "twitter:title", article.title);
    html = upsertMeta(html, "name", "twitter:description", description);

    if (article.thumbnail_url) {
      html = upsertMeta(html, "property", "og:image", article.thumbnail_url);
      html = upsertMeta(html, "name", "twitter:image", article.thumbnail_url);
    }

    const headers = new Headers(response.headers);
    headers.delete("content-length");
    return new Response(html, {
      status: response.status,
      headers,
    });
  } catch {
    return context.next();
  }
}
