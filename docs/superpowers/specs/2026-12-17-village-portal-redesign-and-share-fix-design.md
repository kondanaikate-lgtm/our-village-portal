# Design Document: Village Portal Redesign (Approach 1) & News Sharing Bug Fix

**Date:** 2026-12-17  
**Project:** เว็บไซต์ทางการ หมู่บ้านแซร์ออ หมู่ที่ 2 (`E:\WebsiteMuu2\our-village-portal-main`)  
**Status:** Draft — Pending User Approval

---

## 1. Intent & The Why

The current website for **หมู่บ้านแซร์ออ หมู่ที่ 2** (Saeo Village Moo 2) feels like a flat, monotonous single-page scroll with no clear visual focal point. The village leader's photo is buried halfway down the homepage in a uniform 4-card grid, and the overall experience feels static and unengaging. At the same time, sharing news links to other people is broken: recipients who click a shared `/news/<slug>` link cannot open the article.

The village wants a **modern, approachable, and engaging community portal** that works well for every generation — **lively and fun for children/youth to browse, yet clear, dignified, and easy to read for adults and seniors ("เด็กก็ดูได้ ผู้ใหญ่ก็ดูดี")** — with the **village leader's portrait featured prominently**, playful yet tasteful interactive touches, and a rock-solid news sharing experience. All work must be built and verified **locally first** (after installing Node.js on this machine) without pushing or deploying over the live online site.

---

## 2. Goals, Non-Goals, and Anti-Goals

### Goals
1. **Local Development First:** Install Node.js LTS on this Windows machine, install dependencies, and run the site locally (`localhost`) for review before any online deployment.
2. **Fix News Sharing Completely:**
   - Ensure direct links to `/news/<slug>` (and every other client-side route) open reliably on Netlify instead of returning 404.
   - Handle Thai Unicode slugs safely across chat apps (LINE, Facebook Messenger, browsers) including encoded/double-encoded URLs.
   - Make sharing effortless on both mobile and desktop (Web Share API + LINE/Facebook/X + reliable copy-link fallback) and provide ready-to-deploy Open Graph metadata injection for social link previews.
3. **Prominent Village Leader Showcase:** Put the village headman's photo front and center on the homepage Hero and upgrade the leadership/committee section into an interactive spotlight rather than static identical cards.
4. **Royal Purple & Gold Default Identity + Festival Theme System:**
   - Use **ม่วง-ทอง (Royal Purple & Warm Gold)** as the signature default theme (the village headman's favorite colors).
   - Provide an Admin-configurable **Festival & Event Theme Switcher** in Settings so the village can adapt the site's colors, greeting ribbon, and subtle seasonal effects to any holiday/event throughout the year (New Year, Songkran, Loy Krathong, Royal Yellow/Father's Day, Mother's Day, Formal Navy-Gold, Mourning/Monochrome).
5. **Google Maps Integration (Editable in Settings):**
   - Display an interactive Google Map pinned to the village's exact location (`https://maps.app.goo.gl/ESyBcE4w7zGunUf26` → `13.906938, 102.518957`) with a one-tap "เปิดนำทางใน Google Maps" button on both the Homepage and Contact page, fully editable from Admin Settings.
6. **Customizable Navigation Menus in Settings:**
   - Allow admins to rename, show/hide, reorder, or add custom navigation menu items from `SettingsAdmin` without editing code.
7. **Break the "Flat Single Page" Feel & All-Ages Usability:** Create unmistakable visual rhythm across sections (varied backgrounds, editorial Bento grids, interactive controls, micro-interactions, and purposeful motion) with `ก- / ก / ก+` font-size switcher, Global Search, and big touch targets.

### Non-Goals
- **No online deployment or Git push** during this phase — the live production site and GitHub repository remain untouched until the user reviews locally and explicitly approves going live.
- **No destructive or required changes to the production Supabase schema** — new Settings configurations (theme, map, menus) persist inside the existing `village_info` table (`section_key` JSON documents) so they work immediately with zero schema risk.
- **No full rewrite of other Admin pages** (`NewsAdmin`, `PersonnelAdmin`, etc.) — Admin enhancements focus specifically on `SettingsAdmin` (Theme/Festival, Google Map, Menu Management).

### Anti-Goals (What Would Make This a Failure)
- Overly flashy or distracting animations that make text hard to read for older villagers or violate `prefers-reduced-motion`.
- Generic SaaS/startup aesthetics (neon gradients, English-first jargon) that feel disconnected from a Thai rural community.
- Breaking existing Admin `site_settings` controls (e.g., banner carousel settings, `image-only` hero mode, `personnelImageShape`, footer configuration).
- Fixing only the share button UI without fixing Netlify SPA routing (which is the actual root cause of broken shared links).

---

## 3. Constraints

- **Environment:** Windows 11, PowerShell 5.1. Node.js is not yet installed; `winget` is available (`C:\Users\SudKate\AppData\Local\Microsoft\WindowsApps\winget.exe`). No `.git` directory exists in `E:\WebsiteMuu2\our-village-portal-main`.
- **Tech Stack:** Existing React 18 + TypeScript + Vite 5 + Tailwind CSS 3 + shadcn/ui + React Router 6 + Supabase JS + Lucide icons + Embla Carousel + Vitest. Keep dependencies lean (avoid unnecessary heavy animation libraries when clean CSS + `IntersectionObserver` + Radix UI achieve smooth, fast results).
- **Backend:** Read/write against the existing configured Supabase instance via `.env` (read-only queries for public UI; do not mutate production database rows or run destructive migrations).
- **Live Site Safety:** Never run `netlify deploy` or push to GitHub during this task.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs |
|---|---|---|
| **Approach 1: Modern Civic Magazine & Leader Spotlight (Selected)** | Split Hero with prominent Village Headman portrait on the right + live breaking-news pill on the left; floating Quick Action Dock; Magazine Bento News Grid with inline category filter; Interactive Leader & Committee Spotlight Switcher; all-ages `ก-/ก+` font-size control & Global Search modal. | Clear visual rhythm and high engagement across all ages; preserves every existing Supabase feature & Admin setting; keeps scrolling structured rather than hiding content behind tabs. |
| **Approach 2: Interactive Community Hub (Tabbed)** | Full-width "Message from Headman" card below banner + central tabbed hub switching between News, Events, OTOP, and Gallery to shorten page height. | Shorter scroll, but hides content behind tabs, which is less discoverable for older villagers. |
| **Approach 3: Warm Storytelling Village** | Editorial storytelling palette with dark Leadership Stage, news ticker, and OTOP carousel. | High artistic personality, but leans more toward tourism/brochure feel than a practical daily village service portal. |

**Why Approach 1 was selected:** The user chose Approach 1 because it makes the village leader's photo unmistakable the moment the page opens, replaces the flat single-page look with lively editorial variety and interactive components, and stays accessible for both children and seniors.

---

## 5. Detailed Design Specification

### 5.1 Local Node.js Setup (Our Call on Tooling)
- Install **Node.js LTS** (`OpenJS.NodeJS.LTS`) via `winget install --id OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements`.
- Refresh `PATH` in session commands (`C:\Program Files\nodejs`), verify `node -v` and `npm -v`.
- Run `npm install` in `E:\WebsiteMuu2\our-village-portal-main`.
- Start `npm run dev` locally on port `8080` (as configured in `vite.config.ts`) and verify visually in the browser.

### 5.2 News Sharing Bug Fix (Root Cause + Defense in Depth)

**Confirmed Root Causes:**
1. **Missing Netlify SPA Fallback (Primary Cause of 404):** `public/` has no `_redirects` file and root has no `netlify.toml`. Because React Router uses `BrowserRouter`, navigating to `/news/<slug>` directly from a shared link causes Netlify to return `404 Page Not Found`.
2. **Thai Slug Encoding Edge Cases:** `src/lib/slugify.ts` creates Thai slugs. Chat apps (especially LINE and Facebook) can double-encode percent sequences or append whitespace/punctuation; `NewsDetail.tsx` currently queries `.eq("slug", slug)` raw.
3. **Fragile Copy/Share UX:** `copyLink` calls `navigator.clipboard.writeText()` without `try/catch` or fallback (fails in non-HTTPS local preview or in-app WebViews like LINE), and mobile users don't get native OS share (`navigator.share`).
4. **Client-Side-Only OG Tags:** `react-helmet-async` updates `<meta property="og:*">` in the browser only; LINE/Facebook link preview bots don't run JS, so shared links show no news image or article title.

**Fix Design:**
1. **SPA Routing Config:**
   - Add `netlify.toml` at project root configuring `[build]` (`command = "npm run build"`, `publish = "dist"`), SPA catch-all redirect `/* -> /index.html` (`status = 200`), and `[[edge_functions]]` mapping `/news/*` to `news-og`.
   - Add `public/_redirects` with `/* /index.html 200` as belt-and-suspenders fallback.
2. **Netlify Edge Function for Social Link Previews (`netlify/edge-functions/news-og.ts`):**
   - Deploy context: The project deploys via **GitHub → Netlify continuous deployment** (stated by the user).
   - Intercepts requests to `/news/:slug` when `User-Agent` matches social/preview crawlers (LINE, Facebook, Twitterbot, Discordbot, TelegramBot, WhatsApp, etc.).
   - Reads Supabase credentials exclusively via `Netlify.env.get(...)` (`VITE_SUPABASE_URL` / `SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_ANON_KEY`) — **never hardcoding keys in source code** so Netlify's Secrets Scanner is never tripped. If env vars are absent in Netlify dashboard, falls through cleanly to `context.next()` without breaking page loads.
   - Safely decodes `:slug`, queries the published article (`title`, `excerpt`, `thumbnail_url`) from Supabase REST API, and rewrites the `<title>`, `og:*`, and `twitter:*` meta tags in `index.html` with proper HTML escaping.
   - Falls through cleanly to the normal SPA response on any error or for normal browsers.
3. **Resilient Slug Resolution (`src/lib/newsSlug.ts` + `NewsDetail.tsx`):**
   - Helper `normalizeSlugParam(rawSlug)` that iteratively decodes percent-encoding safely (up to 2 passes inside `try/catch`), trims whitespace/trailing slashes, and normalizes Unicode (`NFC`).
   - Query tries normalized slug first; if not found, falls back to checking `id` (if UUID) or raw slug, so slightly altered shared links still resolve whenever possible.
   - Ensure `News.tsx` and `NewsSection.tsx` encode slugs cleanly via `encodeURIComponent(item.slug)` in `Link` paths and share URLs.
4. **Upgraded Share Utility & Component (`src/lib/share.ts` + `src/components/shared/ShareMenu.tsx`):**
   - Supports **Native Mobile Share** (`navigator.share`) when available, plus **LINE**, **Facebook**, **X**, and **Copy Link** with `navigator.clipboard` + fallback `textarea` copy + clear Thai toast notification.
   - Displays a share action both on news cards (quick share) and prominently at the top/bottom of `NewsDetail`.
5. **Automated Unit Tests (Vitest):**
   - Tests for `normalizeSlugParam` (Thai slugs, encoded/double-encoded slugs, invalid `%` sequences, trailing slashes).
   - Tests for share URL builders and copy fallback behavior.

### 5.3 Visual Identity, Festival Themes & All-Ages Polish
- **Default Signature Palette — ม่วง-ทอง (Royal Purple & Warm Gold) (`src/index.css` + `src/config/themes.ts`):**
  - Default theme honors the village headman's preference for **Purple & Gold**:
    - `--primary`: Regal Royal Purple (`274 54% 30%`), `--primary-deep`: Deep Imperial Purple (`276 64% 18%`), `--primary-glow`: Radiant Amethyst (`278 58% 44%`).
    - `--accent` / `--gold`: Luminous Warm Gold (`42 82% 52%`), `--accent-glow`: Soft Sun Gold (`45 90% 66%`).
    - `--background`: Warm Ivory (`38 32% 98%`), `--secondary`: Soft Lavender-Cream (`275 24% 94%`), crisp elevated white cards (`--card`).
    - `--community`: Fresh Emerald (`158 56% 36%`) for live status indicators & youth-friendly service accents.
- **Festival & Seasonal Theme Engine (`src/config/themes.ts` + `src/contexts/ThemeConfigContext.tsx`):**
  - Theme presets switch CSS custom properties on `:root` (`data-festival-theme`) dynamically with smooth color transitions:
    1. `purple-gold` — **ม่วง-ทอง (ค่าเริ่มต้น — ประจำหมู่บ้าน)**
    2. `navy-gold` — **น้ำเงิน-ทอง (สุภาพราชการ)**
    3. `new-year` — **ปีใหม่ / คริสต์มาส** (แดงเบอร์กันดี + ทอง + เขียวสน, ประกายหิมะ/ดาวทองเบาๆ)
    4. `songkran` — **สงกรานต์ (เมษายน)** (ฟ้าครามสดใส + ทอง + เขียวน้ำทะเล, ลายหยดน้ำ/ดอกไม้เบาๆ)
    5. `loy-krathong` — **ลอยกระทง** (น้ำเงินราตรี + ทองโคมไฟ, แสงโคมลอยอุ่นๆ)
    6. `royal-yellow` — **วันพ่อ / วันสำคัญ (เหลือง-ทอง)** (กรมท่าเข้ม + เหลืองทอง)
    7. `mother-day` — **วันแม่ (ฟ้า-ทอง)** (ฟ้าคราม + ทองอ่อน)
    8. `mourning` — **ไว้อาลัย / สำรวม (ขาว-ดำ-เทา)** (ปรับโทนสีทั้งเว็บให้สุภาพสำรวม)
  - Optional **Festival Greeting Ribbon** (แถบข้อความต้อนรับเทศกาลเหนือ/ใต้ Header เช่น "สวัสดีปีใหม่ ๒๕๗๐ ชาวบ้านแซร์ออ ม.๒") + optional **subtle CSS decorative ambient effect** (pointer-events-none, disabled under `prefers-reduced-motion`).
  - Persisted in Supabase `village_info` (`section_key = 'site-theme-config'`). Also supports instant live preview inside `SettingsAdmin` before saving!
- **Typography:** Keep `Prompt` (display headings) + `Sarabun` (highly legible Thai body text), with improved line-height, clearer hierarchy, and slightly larger default body legibility on mobile.
- **All-Ages Font Size Control (`src/contexts/AccessibilityContext.tsx`):**
  - Compact `ก- / ก / ก+` switcher in the top bar (persisted in `localStorage`) adjusting `document.documentElement.style.fontSize` between `100%` (ปกติ), `112.5%` (ใหญ่), and `125%` (ใหญ่มาก).
- **Global Search Dialog (`src/components/layout/GlobalSearchDialog.tsx`):**
  - Accessible via a search button in the Header (and `Ctrl+K` shortcut). Searches across live Supabase `news`, `events`, `otop_products`, `documents`, and `personnel`, plus quick links to common pages (ร้องเรียน, ติดต่อผู้ใหญ่บ้าน, ITA).

### 5.3.1 Google Maps & Customizable Menus (Editable in `SettingsAdmin`)
- **Google Maps (`src/config/map.ts` + `src/hooks/use-portal-config.ts` + `src/components/shared/VillageMapCard.tsx`):**
  - Default location pre-configured from user's link:
    - Share URL: `https://maps.app.goo.gl/ESyBcE4w7zGunUf26`
    - Resolved Coordinates: `13.906938, 102.518957`
    - Embed URL: `https://maps.google.com/maps?q=13.906938,102.518957&z=16&output=embed` (works without API key)
    - Place Label: `หมู่บ้านแซร์ออ หมู่ที่ 2 (ที่ทำการผู้ใหญ่บ้าน)`
  - Smart parser: if an admin pastes coordinates (`13.906938, 102.518957`), a full `google.com/maps` URL containing `@lat,lng` or `q=...`, or a raw `<iframe>` embed code, the helper automatically derives a clean embed preview while preserving the clickable share link!
  - Shown prominently on both **Homepage** (`ContactQuickSection`, togglable in Settings) and **Contact Page** (`Contact.tsx`), with one-click **"เปิดนำทางใน Google Maps"** and **"คัดลอกพิกัด"** buttons.
  - Persisted in `village_info` (`section_key = 'site-map-config'`, with automatic fallback to existing `contact-map` row if set).
- **Menu Management (`src/hooks/use-portal-config.ts` + `SettingsAdmin` "เมนูเว็บไซต์" Tab):**
  - Loads customizable `NAV_ITEMS` from `village_info` (`section_key = 'site-menu-config'`), falling back cleanly to default `NAV_ITEMS` from `src/config/site.ts`.
  - In `SettingsAdmin`, admins can:
    - Rename any top-level menu or sub-menu label
    - Toggle visibility (show/hide) of any menu item
    - Reorder top-level items (move up / move down)
    - Add or remove custom links (internal `/...` or external `https://...`)
    - Reset to default menu structure in one click.
  - Changes immediately reflect in `SiteHeader` (desktop + mobile drawer).

### 5.4 Homepage Architecture (Breaking the Flat Single-Page Feel)

Sections alternate visually in density, background tone, and layout structure:

1. **Refined Header (`SiteHeader.tsx`):**
   - Slim top utility bar with village welcome text, quick call to Headman (`098-982-5684`), and the `ก- / ก / ก+` font-size switcher.
   - Main navigation bar with Village emblem/logo, clean dropdown menus, **Search button**, and Admin/Login button. Mobile drawer remains clear with large tap targets.

2. **Hero Split Showcase + Prominent Village Headman Portrait (`HeroSection.tsx` + `HeadmanSpotlightBand.tsx`):**
   - **Admin compatibility & height rules (Builder Call):**
     - When `settings.heroLayout === "overlay"` (default): renders the **Split Showcase Hero** directly over the village hero/banner carousel, using `min-h` sizing (never fixed clipping `height` or rigid `aspect-ratio` lock that would crop the portrait) so the `4:5` Headman Portrait Card always fits cleanly across `compact`, `normal`, `tall`, and `aspect` settings. `SettingsAdmin` Live Preview renders this same updated `HeroSection` cleanly (with `previewBanners` / `settingsOverride` honored).
     - When `settings.heroLayout === "image-only"` (e.g., admin uploaded graphic banners that already contain text): keeps the banner carousel **100% unobstructed** ("ไม่มีตัวหนังสือบัง") to honor the Admin setting, and automatically displays the **Prominent Village Headman Spotlight Showcase Band** immediately below the banner (above `QuickActionsBar`), with `QuickActionsBar` rendered flush (no `-mt-8` overlap onto banner graphics). This guarantees the Village Headman portrait is ALWAYS front-and-center at the top of the homepage regardless of the live `site_settings.hero_layout` value.
   - **Split Showcase Content:**
     - Background: Full-bleed village hero image or active Supabase banner carousel with refined deep-navy atmospheric gradient scrim and subtle golden Thai-inspired accent border.
     - **Left column (~58% on desktop):**
       - Interactive **Breaking / Latest Pinned News Pill** (clickable link to the newest pinned or latest published news item, with subtle live indicator).
       - Bold village display heading (`settings.siteName`) + location chip (`ต.แซร์ออ อ.วัฒนานคร จ.สระแก้ว`).
       - Concise welcome description.
       - High-clarity CTA buttons (honoring `settings.heroShowCta`): **"ดูข่าวสารล่าสุด"** (gold primary) + **"แจ้งเรื่อง / ร้องเรียน"** (glass outline).
     - **Right column (~42% on desktop) — Prominent Village Leader Spotlight Card:**
       - Dynamically fetches the first active record from `personnel` (`order_index` ascending), falling back to `SITE_INFO.headman` if empty.
       - Large, unmistakable vertical portrait frame (`aspect-[4/5]` / tall showcase frame) with warm golden ring, subtle layered backdrop card glow, and gentle hover depth.
       - Badge **"ผู้ใหญ่บ้าน หมู่ที่ 2"**, leader's full name & position, optional short welcome quote/bio, and two instant-action buttons: **"โทรหาผู้ใหญ่บ้าน"** (`tel:`) and **"ทำเนียบผู้นำ"** (`/about/personnel`).
     - If multiple active `banners` exist, sleek carousel indicators & prev/next controls let users flip banners smoothly without obscuring the leader card.

3. **Floating Quick Action Dock (`QuickActionsBar.tsx`):**
   - Overlaps the lower edge of the Hero (`-mt-8 relative z-20`) as a crisp elevated bar of **6 colorful, easy-to-tap service tiles**:
     1. ข่าวประชาสัมพันธ์ (`/news`)
     2. แจ้งเหตุ / ร้องเรียน (`/complaints`)
     3. เอกสารดาวน์โหลด (`/services/documents`)
     4. สินค้า OTOP (`/services/otop`)
     5. ปฏิทินกิจกรรม (`/events`)
     6. แกลเลอรี่ภาพ (`/gallery`)
   - Each tile has a distinct soft tinted icon badge, crisp label, short 3-word subtitle, and playful hover lift.

4. **Magazine Bento News Section (`NewsSection.tsx`):**
   - Header with **inline category filter pills** ("ทั้งหมด" + top categories from `news_categories`) so visitors can filter news right on the homepage without leaving!
   - **Asymmetric Editorial Layout:**
     - **Featured Lead Story (left, spans 2 rows / ~55% width on desktop):** Large 16:10 image, pinned/category badge, bold headline, excerpt, Thai date, view count, and quick Share button.
     - **Secondary Stories (right stack + bottom row):** Crisp horizontal cards (thumbnail + category + title + date + quick Share button) so the eye scans effortlessly like a modern digital magazine.

5. **Interactive Leadership & Committee Spotlight (`PersonnelSection.tsx`):**
   - Set on a **contrasting deep-navy section band** (`bg-gradient-primary text-primary-foreground`) with subtle golden decorative geometry so it visually pops out from the light sections above and below.
   - Fetches active `personnel` (up to 8 members).
   - **Interactive Spotlight + Roster Switcher:**
     - **Active Leader Stage (left/top):** Displays the currently selected leader in a prominent elevated showcase card with large photo (respecting `settings.personnelImageShape` nicely), badge, name, position, department, bio, and direct Call / Email buttons.
     - **Interactive Team Selector (right/bottom):** Grid of clickable mini-profile cards with active gold highlight ring; clicking (or keyboard arrowing) smoothly transitions the spotlight card to that person, with an indicator and link to view the full directory (`/about/personnel`).

6. **Lively Upcoming Events + Community OTOP Showcase (`EventsSection.tsx`, `OtopSection.tsx`):**
   - **EventsSection:** Horizontal/grid calendar cards with bold date block, smart relative countdown pill ("วันนี้!", "พรุ่งนี้", "อีก X วัน"), time, location, and click-to-preview modal or link to `/events`.
   - **OtopSection:** Rich product showcase cards on a warm soft-cream band with large photos, crisp price badge, community maker contact button (`tel:`), and hover image zoom.

7. **Village Quick Contact & Services Band (`ContactQuickSection.tsx`) + Floating Helper (`FloatingQuickTools.tsx`):**
   - Refined 2-column contact card & service shortcuts, plus a non-intrusive floating **"ขึ้นด้านบน / โทรด่วน"** pill in the bottom-right corner that appears after scrolling.

8. **Sub-page Polish (`NewsDetail.tsx`, `News.tsx`):**
   - `NewsDetail.tsx`: Top reading progress bar, upgraded `ShareMenu` (with native share + reliable copy), **interactive photo lightbox** when clicking gallery images (instead of jumping to raw image URLs), and a **"ข่าวที่เกี่ยวข้อง / ข่าวล่าสุดอื่นๆ"** section at the bottom to keep visitors exploring.
   - `News.tsx`: Consistent modern card styling + quick Share button on each card.

9. **Motion & Delight (`ScrollReveal.tsx`):**
   - Lightweight `IntersectionObserver` reveal wrapper with subtle staggered entrance (`fade-in-up`), completely disabled when `prefers-reduced-motion: reduce` is active.

---

## 6. Decisions Made

- **User Decisions:**
  - Work locally in `E:\WebsiteMuu2\our-village-portal-main` first; install Node.js locally; do NOT deploy/push online yet.
  - Fix the broken news sharing bug.
  - Redesign using **Approach 1 (Modern Civic Magazine & Leader Spotlight)** with prominent village leader imagery and lively interactive touches suitable for both children and adults.
  - Default theme color palette: **ม่วง-ทอง (Royal Purple & Gold)** per the village headman's preference.
  - Google Maps feature pinned to `https://maps.app.goo.gl/ESyBcE4w7zGunUf26` (`13.906938, 102.518957`), editable in Admin Settings.
  - Customizable menus and **Festival/Seasonal Theme Switcher** editable in Admin Settings so the site adapts to every holiday/event.
- **Builder/Designer Calls (Open to User Adjustment):**
  - Store new Theme, Google Maps, and Menu configurations inside the existing `village_info` table (`site-theme-config`, `site-map-config`, `site-menu-config`) so they save to Supabase immediately without altering production DB schema.
  - Include a subtle preview switcher in `SettingsAdmin` so the admin can preview every festival theme before clicking Save.
  - Include `netlify.toml`, `public/_redirects`, and `netlify/edge-functions/news-og.ts` (reading env vars via `Netlify.env.get(...)` with zero hardcoded keys) so when the user pushes to GitHub → Netlify later, SPA routing works immediately and LINE/Facebook OG previews activate as soon as `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` are present in Netlify environment variables.
  - Handle both `heroLayout = "overlay"` (Split Hero with Headman Portrait) and `heroLayout = "image-only"` (unobstructed graphic banner + Headman Spotlight Band immediately underneath) so the Headman portrait is always prominent without breaking existing Admin banner settings.
  - Add `ก- / ก / ก+` font-size switcher and `Ctrl+K` Global Search for multi-generational usability.

---

## 7. What's Left to the Builder

- Exact Tailwind utility classes, responsive breakpoints, spacing tokens, and animation timings.
- Internal helper decomposition and Vitest test file organization.
- Handling graceful loading skeletons and empty states when optional Supabase tables (`events`, `otop_products`, `banners`, `personnel`) have 0 rows.
