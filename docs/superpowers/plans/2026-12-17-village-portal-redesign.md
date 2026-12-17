# Village Portal Redesign (Approach 1), Festival Themes, Maps & News Share Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Install Node.js locally, fix the broken news-sharing deep-link bug, and deliver the Approach 1 ("Modern Civic Magazine & Leader Spotlight") redesign with Royal Purple & Gold default theme, Admin-managed Festival Themes, editable Google Maps (`13.906938, 102.518957`), editable Menus, and all-ages usability — verified locally on `localhost:8080` without deploying online.

**Architecture:** Build on the existing React 18 + Vite + TypeScript + Tailwind + shadcn/ui + Supabase codebase. Store the new customizable Portal configurations (Festival Theme, Google Map, Navigation Menus) as JSON documents in the existing `village_info` Supabase table (`site-theme-config`, `site-map-config`, `site-menu-config`) so they persist cleanly with zero production schema changes. Apply CSS variable themes dynamically via `data-festival-theme` on `:root` and ship Netlify SPA redirect + Edge Function OG tag injection ready for future GitHub→Netlify deployment.

**Tech Stack:** React 18, TypeScript, Vite 5, Tailwind CSS 3, shadcn/ui (Radix UI), React Router 6, Supabase JS, Lucide Icons, Embla Carousel, Vitest, Netlify Edge Functions (Deno).

**Spec:** [2026-12-17-village-portal-redesign-and-share-fix-design.md](file:///E:/WebsiteMuu2/our-village-portal-main/docs/superpowers/specs/2026-12-17-village-portal-redesign-and-share-fix-design.md)

## Global Constraints

- **Local only:** Do NOT push to GitHub, initialize a remote push, or run `netlify deploy`.
- **Supabase safety:** Do NOT mutate existing production database schema or existing content rows during build/test.
- **Admin compatibility:** Preserve existing `site_settings` controls (`heroLayout`, `heroDisplayMode`, `heroHeight`, `heroShowCta`, `personnelImageShape`, `footerColumns`, etc.) and `SettingsAdmin` Live Preview.
- **No hardcoded secrets:** `netlify/edge-functions/news-og.ts` reads env vars exclusively via `Netlify.env.get(...)`.
- **Default branding:** Royal Purple & Gold (`purple-gold`) default palette; village Google Maps default `https://maps.app.goo.gl/ESyBcE4w7zGunUf26` (`13.906938, 102.518957`).
- **Accessibility:** Respect `prefers-reduced-motion: reduce` for all decorative/reveal animations and preserve high text contrast across all 8 themes.

## Review Focus

- **Malformed / double-encoded Thai news slugs:** Chat apps (LINE/Facebook) can double-encode `%E0%B8...` or truncate trailing characters; `normalizeSlugParam` must decode safely without throwing `URIError` and fall back cleanly.
- **Clipboard API unavailable in HTTP / in-app WebViews:** `copyTextToClipboard` must catch errors and fall back to a hidden `textarea` + `execCommand('copy')` without crashing.
- **Admin Google Map inputs of mixed formats:** Admins may paste a short `maps.app.goo.gl` URL, a `google.com/maps/@lat,lng` URL, raw coordinates `13.906938, 102.518957`, or an `<iframe>` HTML snippet; `parseMapConfig` must safely extract an embed URL without XSS or broken iframes.
- **Corrupted or missing JSON in `village_info` config keys:** Portal config hooks (`site-theme-config`, `site-map-config`, `site-menu-config`) must validate parsed JSON and fall back cleanly to defaults if empty or invalid.
- **Admin `hero_layout = "image-only"` setting live in Supabase:** The Hero must keep image-only banners unobstructed while still displaying the Village Headman Spotlight Band prominently directly below it.

---

### Task 1: Install Node.js LTS & Bootstrap Local Dev/Test Environment

**Files:**
- Verify: `package.json`, `vitest.config.ts`, `vite.config.ts`

**Interfaces:**
- Produces: Working `node`, `npm`, `node_modules`, passing baseline `npm test` and `npm run build`.

- [ ] **Step 1: Install Node.js LTS via winget**
  Run: `winget install --id OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements`
  Expected: `C:\Program Files\nodejs\node.exe` exists and `node -v` prints v20+ or v22+.
- [ ] **Step 2: Install project dependencies**
  Run `npm install` in `E:\WebsiteMuu2\our-village-portal-main`.
  Expected: `node_modules` installed cleanly with exit code 0.
- [ ] **Step 3: Verify existing test suite runs**
  Run: `npm test`
  Expected: Vitest runs and passes `src/test/example.test.ts`.

---

### Task 2: Fix News Sharing Bug (Netlify SPA Routing, OG Edge Function, Slug & Share Utilities)

**Files:**
- Create: `netlify.toml`
- Create: `public/_redirects`
- Create: `netlify/edge-functions/news-og.ts`
- Create: `src/lib/newsSlug.ts`
- Create: `src/lib/share.ts`
- Create: `src/components/shared/ShareMenu.tsx`
- Modify: `src/pages/NewsDetail.tsx`
- Modify: `src/pages/News.tsx`
- Test: `src/test/newsShare.test.ts`

**Interfaces:**
- Produces:
  - `normalizeSlugParam(rawSlug: string | undefined): string`
  - `buildNewsPath(slug: string): string`
  - `buildNewsShareUrl(slug: string, origin?: string): string`
  - `buildSocialShareUrls(url: string, title: string): { facebook: string; line: string; twitter: string }`
  - `copyTextToClipboard(text: string): Promise<boolean>`
  - `<ShareMenu url={string} title={string} excerpt?: string triggerLabel?: string variant?: ... size?: ... iconOnly?: boolean />`

- [ ] **Step 1: Write failing unit tests in `src/test/newsShare.test.ts`**
  Cover Thai slug normalization (plain Thai, single-encoded, double-encoded, malformed `%ZZ`, trailing slash), `buildNewsPath`, `buildSocialShareUrls`, and `copyTextToClipboard` fallback when `navigator.clipboard` rejects.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npm test`
  Expected: FAIL because `src/lib/newsSlug.ts` and `src/lib/share.ts` do not exist.
- [ ] **Step 3: Create `src/lib/newsSlug.ts` and `src/lib/share.ts`**
  Implement safe recursive decoding (max 2 passes), NFC normalization, clean URL encoding, native Web Share helper, and clipboard fallback.
- [ ] **Step 4: Run unit tests to verify pass**
  Run: `npm test`
  Expected: PASS on all tests in `src/test/newsShare.test.ts`.
- [ ] **Step 5: Add `netlify.toml`, `public/_redirects`, and `netlify/edge-functions/news-og.ts`**
  Configure `/* -> /index.html 200` SPA fallback and crawler-only OG meta injection using `Netlify.env.get(...)` with HTML escaping and safe fallback.
- [ ] **Step 6: Create `src/components/shared/ShareMenu.tsx` and upgrade `NewsDetail.tsx` + `News.tsx`**
  Wire `normalizeSlugParam` + resilient Supabase lookup (normalized slug → raw slug → UUID `id` fallback), reading progress bar, interactive image Lightbox modal, related news strip, and `ShareMenu` on both `NewsDetail` and `News` cards.

---

### Task 3: Purple-Gold Default Palette, Festival Theme Engine, Google Map & Menu Configs

**Files:**
- Create: `src/config/themes.ts`
- Create: `src/config/map.ts`
- Create: `src/hooks/use-portal-config.ts`
- Create: `src/contexts/AccessibilityContext.tsx`
- Create: `src/contexts/ThemeConfigContext.tsx`
- Create: `src/components/layout/FestivalDecor.tsx`
- Modify: `src/index.css`
- Modify: `tailwind.config.ts`
- Modify: `src/App.tsx`
- Test: `src/test/portalConfig.test.ts`

**Interfaces:**
- Produces:
  - `FESTIVAL_THEMES: Record<FestivalThemeId, FestivalThemeDefinition>` (`purple-gold`, `navy-gold`, `new-year`, `songkran`, `loy-krathong`, `royal-yellow`, `mother-day`, `mourning`)
  - `DEFAULT_MAP_CONFIG` (`shareUrl: "https://maps.app.goo.gl/ESyBcE4w7zGunUf26"`, `coordinates: "13.906938, 102.518957"`)
  - `resolveMapEmbedUrl(config: MapConfig): string`
  - `parsePortalJson<T>(raw: string | null | undefined, fallback: T): T`
  - `useThemeConfig()`, `useAccessibility()`, `usePortalConfig()`

- [ ] **Step 1: Write failing tests in `src/test/portalConfig.test.ts`**
  Cover `resolveMapEmbedUrl` (coordinates, `google.com/maps/@lat,lng`, iframe HTML snippet, invalid/XSS javascript URL rejected safely, default fallback to `13.906938,102.518957`) and `parsePortalJson` (valid JSON, malformed JSON, null/empty fallback) and all 8 `FESTIVAL_THEMES` definitions.
- [ ] **Step 2: Run tests to verify failure**
  Run: `npm test`
  Expected: FAIL because `src/config/map.ts` and `src/config/themes.ts` do not exist.
- [ ] **Step 3: Implement `src/config/themes.ts`, `src/config/map.ts`, `src/hooks/use-portal-config.ts`**
  Implement pure helpers, defaults, and Supabase `village_info` loaders/savers for `site-theme-config`, `site-map-config`, `site-menu-config`.
- [ ] **Step 4: Run tests to verify pass**
  Run: `npm test`
  Expected: PASS on all tests in `src/test/portalConfig.test.ts`.
- [ ] **Step 5: Update `src/index.css` with Royal Purple & Gold default tokens + all 8 `[data-festival-theme="..."]` CSS variable overrides**
  Include smooth color transitions, `--community` accent token, and respectful `prefers-reduced-motion` rules.
- [ ] **Step 6: Create `AccessibilityContext.tsx`, `ThemeConfigContext.tsx`, `FestivalDecor.tsx` and wire providers in `src/App.tsx`**
  Ensure `ThemeConfigProvider` applies `data-festival-theme` to `document.documentElement` and renders the optional greeting ribbon + subtle ambient festival overlay.

---

### Task 4: Modern Civic Header, Global Search, Font-Size Controls & Floating Quick Tools

**Files:**
- Create: `src/components/layout/GlobalSearchDialog.tsx`
- Create: `src/components/layout/FloatingQuickTools.tsx`
- Create: `src/components/shared/ScrollReveal.tsx`
- Modify: `src/components/layout/SiteHeader.tsx`
- Modify: `src/components/layout/SiteLayout.tsx`
- Modify: `src/components/layout/SiteFooter.tsx`

**Interfaces:**
- Consumes: `useAccessibility()`, `useThemeConfig()`, `usePortalConfig()`, `useSiteSettings()`
- Produces: Accessible responsive Header with dynamic customizable menus, `ก- / ก / ก+` switcher, `Ctrl+K` Global Search across Supabase entities, Festival Greeting Ribbon, and floating scroll-top/quick-call helper.

- [ ] **Step 1: Create `ScrollReveal.tsx`, `GlobalSearchDialog.tsx`, and `FloatingQuickTools.tsx`**
- [ ] **Step 2: Upgrade `SiteHeader.tsx`, `SiteLayout.tsx`, and `SiteFooter.tsx`**
  Connect dynamic menus from `usePortalConfig().menuItems`, show `ก- / ก / ก+` controls and search button, and add Festival Greeting Ribbon & `FestivalDecor`.

---

### Task 5: Homepage Redesign — Prominent Leader Hero, Quick Action Dock, Bento News & Interactive Leadership Stage

**Files:**
- Create: `src/components/home/HeadmanSpotlightCard.tsx`
- Create: `src/components/home/QuickActionsBar.tsx`
- Create: `src/components/shared/VillageMapCard.tsx`
- Modify: `src/components/home/HeroSection.tsx`
- Modify: `src/components/home/NewsSection.tsx`
- Modify: `src/components/home/PersonnelSection.tsx`
- Modify: `src/components/home/EventsSection.tsx`
- Modify: `src/components/home/OtopSection.tsx`
- Modify: `src/components/home/ContactQuickSection.tsx`
- Modify: `src/pages/Index.tsx`
- Modify: `src/pages/Contact.tsx`

**Interfaces:**
- Consumes: `ShareMenu`, `ScrollReveal`, `VillageMapCard`, `usePortalConfig()`, `useSiteSettings()`, Supabase tables (`personnel`, `news`, `news_categories`, `banners`, `events`, `otop_products`).
- Produces: Complete Approach 1 Homepage + updated Contact page with interactive Google Map.

- [ ] **Step 1: Build `HeadmanSpotlightCard.tsx` and redesign `HeroSection.tsx`**
  Implement Split Showcase Hero with live latest/pinned news pill + prominent vertical Village Headman Portrait Card (`aspect-[4/5]`, golden frame, direct Call & Complaints actions). Honor `heroLayout === "image-only"` by showing unobstructed banners + dedicated Headman Spotlight Band directly underneath. Preserve `settingsOverride` & `previewBanners` for Admin Live Preview.
- [ ] **Step 2: Build `QuickActionsBar.tsx` (6 vibrant, large, all-ages service tiles)**
- [ ] **Step 3: Redesign `NewsSection.tsx` as Magazine Bento Grid with inline category filter pills & card `ShareMenu`**
- [ ] **Step 4: Redesign `PersonnelSection.tsx` as contrasting deep-theme Interactive Leadership & Committee Spotlight Switcher**
- [ ] **Step 5: Upgrade `EventsSection.tsx` (countdown pills + interactive event detail dialog), `OtopSection.tsx` (vibrant showcase), `VillageMapCard.tsx`, `ContactQuickSection.tsx`, `Index.tsx`, and `Contact.tsx`**

---

### Task 6: Admin Settings Enhancements (Festival Themes, Google Maps, Menu Management)

**Files:**
- Modify: `src/pages/admin/SettingsAdmin.tsx`

**Interfaces:**
- Consumes: `FESTIVAL_THEMES`, `DEFAULT_MAP_CONFIG`, `useThemeConfig()`, `usePortalConfig()`, `VillageMapCard`.
- Produces: Three new intuitive Admin Settings tabs/panels — **"ธีมและเทศกาล"** (with instant live preview + greeting ribbon + festive effect toggle), **"แผนที่ Google Maps"** (share URL, coordinates/embed, place label, show-on-home toggle + live map preview), and **"เมนูเว็บไซต์"** (rename, show/hide, reorder, add/delete, reset default).

- [ ] **Step 1: Add "ธีมและเทศกาล" tab with visual theme swatches, instant preview toggle, greeting text input, festive effect switch, and Supabase save**
- [ ] **Step 2: Add "แผนที่ Google Maps" tab with Share URL, coordinates/embed input, live `<VillageMapCard>` preview, show-on-home toggle, and Supabase save**
- [ ] **Step 3: Add "เมนูเว็บไซต์" tab with inline editing, visibility switches, up/down reorder buttons, add custom link, reset defaults, and Supabase save**

---

### Task 7: Verification — Tests, Production Build & Live Local Browser Inspection

**Files:**
- Verify all modified/created files and live app on `http://localhost:8080`.

- [ ] **Step 1: Run unit tests (`npm test`) and verify 100% pass**
- [ ] **Step 2: Run TypeScript + production build (`npm run build`) and verify zero errors**
- [ ] **Step 3: Launch local Vite dev server (`npm run dev`) as daemon on port 8080**
- [ ] **Step 4: Inspect live rendered pages via browser subagent**
  Verify desktop + mobile layouts on `/`, `/news`, a `/news/<slug>` article page (including direct reload + share menu), `/contact` (Google Map visible & clickable), font-size switcher `ก-/ก+`, Interactive Leader Switcher, and zero console/runtime errors. Fix any visual or runtime issues found and re-verify.
