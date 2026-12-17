import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Autoplay from "embla-carousel-autoplay";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Megaphone,
  MessageSquareWarning,
  Newspaper,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { SITE_INFO } from "@/config/site";
import { supabase } from "@/integrations/supabase/client";
import heroImage from "@/assets/hero-village.jpg";
import { cn } from "@/lib/utils";
import { useSiteSettings, type SiteSettings } from "@/hooks/use-site-settings";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { HeroFestivalLayer } from "@/components/layout/FestivalDecor";
import { buildNewsPath } from "@/lib/newsSlug";
import { HeadmanSpotlightCard, type HeadmanProfile } from "./HeadmanSpotlightCard";

interface BannerSlide {
  id: string;
  title: string | null;
  image_url: string;
  link_url: string | null;
}

interface BreakingNews {
  id: string;
  title: string;
  slug: string;
}

const imageOnlyMaxHClass = (h: SiteSettings["heroHeight"]) => {
  switch (h) {
    case "compact":
      return "max-h-[55vh]";
    case "tall":
      return "max-h-[92vh]";
    case "aspect":
      return "";
    default:
      return "max-h-[80vh]";
  }
};

const overlayMinHeightClass = (h: SiteSettings["heroHeight"]) => {
  switch (h) {
    case "compact":
      return "min-h-[480px]";
    case "tall":
      return "min-h-[640px] lg:min-h-[740px]";
    default:
      return "min-h-[540px] lg:min-h-[620px]";
  }
};

const parseAspect = (s: string): number | null => {
  const m = s?.match(/^(\d+(?:\.\d+)?)\s*[/:]\s*(\d+(?:\.\d+)?)$/);
  if (!m) return null;
  const w = parseFloat(m[1]);
  const h = parseFloat(m[2]);
  if (!w || !h) return null;
  return w / h;
};

const isWithinSchedule = (start: string | null, end: string | null): boolean => {
  if (!start && !end) return true;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };
  const s = start ? toMin(start) : 0;
  const e = end ? toMin(end) : 24 * 60;
  if (s <= e) return cur >= s && cur < e;
  return cur >= s || cur < e;
};

interface HeroSectionProps {
  settingsOverride?: SiteSettings;
  previewBanners?: { src: string; alt: string; href?: string | null }[];
  forceAutoplay?: boolean;
  resetKey?: number | string;
}

export const HeroSection = ({
  settingsOverride,
  previewBanners,
  forceAutoplay,
  resetKey,
}: HeroSectionProps = {}) => {
  const [slides, setSlides] = useState<BannerSlide[]>([]);
  const [headman, setHeadman] = useState<HeadmanProfile>({
    name: SITE_INFO.headman.name,
    position: SITE_INFO.headman.position,
    phone: SITE_INFO.headman.phone,
  });
  const [breakingNews, setBreakingNews] = useState<BreakingNews | null>(null);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const { settings: liveSettings } = useSiteSettings();
  const { themeConfig } = useThemeConfig();
  const settings = settingsOverride ?? liveSettings;
  const isAdminPreview = Boolean(settingsOverride || previewBanners);

  // Dynamic Hero background overlay tint & opacity (controlled in Admin Theme Settings)
  const overlayAlpha = Math.min(0.95, Math.max(0, (themeConfig.heroOverlayOpacity ?? 78) / 100));
  const heroScrimStyle: React.CSSProperties = themeConfig.heroTintFollowTheme
    ? {
        backgroundImage: `linear-gradient(125deg, hsl(var(--primary-deep) / ${overlayAlpha}) 0%, hsl(var(--primary) / ${Math.max(0, overlayAlpha - 0.1)}) 55%, hsl(var(--primary-deep) / ${Math.min(0.96, overlayAlpha + 0.04)}) 100%)`,
      }
    : {
        backgroundImage: `linear-gradient(125deg, rgba(14, 17, 23, ${overlayAlpha}) 0%, rgba(20, 24, 33, ${Math.max(0, overlayAlpha - 0.14)}) 55%, rgba(14, 17, 23, ${Math.min(0.96, overlayAlpha + 0.04)}) 100%)`,
      };

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.("change", handler);
    return () => mq.removeEventListener?.("change", handler);
  }, []);

  const [scheduleTick, setScheduleTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setScheduleTick((n) => n + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const fetchHeroData = async () => {
      const nowIso = new Date().toISOString();
      const [bannersRes, headmanRes, newsRes] = await Promise.all([
        previewBanners
          ? Promise.resolve({ data: null })
          : supabase
              .from("banners")
              .select("id,title,image_url,link_url,start_at,end_at,is_active,type")
              .eq("type", "banner")
              .eq("is_active", true)
              .order("order_index", { ascending: true }),
        supabase
          .from("personnel")
          .select("name,position,department,phone,bio,image_url")
          .eq("is_active", true)
          .order("order_index", { ascending: true })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("news")
          .select("id,title,slug")
          .eq("is_published", true)
          .order("is_pinned", { ascending: false })
          .order("published_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      if (bannersRes.data) {
        const filtered = bannersRes.data.filter((b) => {
          if (b.start_at && b.start_at > nowIso) return false;
          if (b.end_at && b.end_at <= nowIso) return false;
          return true;
        });
        setSlides(filtered as BannerSlide[]);
      }

      if (headmanRes.data) {
        setHeadman({
          name: headmanRes.data.name || SITE_INFO.headman.name,
          position: headmanRes.data.position || SITE_INFO.headman.position,
          department: headmanRes.data.department,
          phone: headmanRes.data.phone || SITE_INFO.headman.phone,
          bio: headmanRes.data.bio,
          image_url: headmanRes.data.image_url,
        });
      }

      if (newsRes.data) {
        setBreakingNews(newsRes.data as BreakingNews);
      }
    };

    fetchHeroData();
  }, [previewBanners]);

  useEffect(() => {
    if (!api) return;
    setCurrent(api.selectedScrollSnap());
    api.on("select", () => setCurrent(api.selectedScrollSnap()));
  }, [api]);

  useEffect(() => {
    if (!api || resetKey === undefined) return;
    api.scrollTo(0, true);
  }, [api, resetKey]);

  const visuals: { src: string; alt: string; href?: string | null }[] = previewBanners
    ? previewBanners
    : slides.length > 0
      ? slides.map((s) => ({ src: s.image_url, alt: s.title ?? "banner", href: s.link_url }))
      : [{ src: heroImage, alt: "ภาพมุมสูงหมู่บ้านแซร์ออ" }];

  const displayVisuals = settings.heroDisplayMode === "single" ? visuals.slice(0, 1) : visuals;
  const isImageOnly = settings.heroLayout === "image-only";
  const fitClass = settings.heroImageFit === "contain" ? "object-contain" : "object-cover";
  const useAspect = settings.heroHeightAspect || settings.heroHeight === "aspect";
  const aspectRatio = parseAspect(settings.heroAspectRatio || "16/9") ?? 16 / 9;
  const imageOnlyMaxH = imageOnlyMaxHClass(useAspect ? "aspect" : settings.heroHeight);

  const imgClass = cn(
    "w-full",
    isImageOnly
      ? settings.heroImageFit === "contain"
        ? cn("h-auto mx-auto object-contain", imageOnlyMaxH)
        : cn("mx-auto object-cover", imageOnlyMaxH, "h-[58vh]")
      : cn("h-full", fitClass),
  );

  const reducedMotionBlocked =
    settings.heroRespectReducedMotion && prefersReducedMotion && !forceAutoplay;
  const scheduleAllows =
    forceAutoplay || isWithinSchedule(settings.heroAutoplayStart, settings.heroAutoplayEnd);
  const autoplayActive =
    (forceAutoplay || settings.heroAutoplay) && !reducedMotionBlocked && scheduleAllows;

  const autoplayPlugins = useMemo(
    () =>
      autoplayActive
        ? [Autoplay({ delay: Math.max(1500, settings.heroAutoplayDelay), stopOnInteraction: false })]
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [autoplayActive, settings.heroAutoplayDelay, resetKey, scheduleTick],
  );

  const aspectStyle: React.CSSProperties | undefined =
    useAspect && isImageOnly ? { aspectRatio: `${aspectRatio}` } : undefined;

  return (
    <>
      <section
        className={cn(
          "relative isolate overflow-hidden",
          isImageOnly ? "bg-primary-deep" : overlayMinHeightClass(settings.heroHeight),
        )}
      >
        {/* Background visual or banner carousel */}
        <div
          className={cn(isImageOnly ? "relative" : "absolute inset-0 -z-10")}
          style={aspectStyle}
        >
          {displayVisuals.length === 1 ? (
            <>
              {displayVisuals[0].href && isImageOnly ? (
                <a
                  href={displayVisuals[0].href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block h-full w-full"
                >
                  <img
                    src={displayVisuals[0].src}
                    alt={displayVisuals[0].alt}
                    className={imgClass}
                  />
                </a>
              ) : (
                <img
                  src={displayVisuals[0].src}
                  alt={displayVisuals[0].alt}
                  className={imgClass}
                />
              )}
              {!isImageOnly && (
                <div className="absolute inset-0 pointer-events-none transition-all duration-300" style={heroScrimStyle} />
              )}
            </>
          ) : (
            <>
              <Carousel
                setApi={setApi}
                opts={{ loop: true }}
                plugins={autoplayPlugins}
                className="h-full w-full"
              >
                <CarouselContent className="h-full ml-0">
                  {displayVisuals.map((v, i) => (
                    <CarouselItem key={i} className="pl-0 basis-full h-full">
                      <div className="relative w-full h-full">
                        {v.href && isImageOnly ? (
                          <a
                            href={v.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block h-full w-full"
                          >
                            <img src={v.src} alt={v.alt} className={imgClass} />
                          </a>
                        ) : (
                          <img src={v.src} alt={v.alt} className={imgClass} />
                        )}
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
              </Carousel>
              {!isImageOnly && (
                <div
                  className="absolute inset-0 pointer-events-none transition-all duration-300"
                  style={heroScrimStyle}
                />
              )}

              {/* Carousel Controls */}
              <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-2 z-20 bg-primary-deep/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-primary-foreground/15">
                <button
                  type="button"
                  aria-label="สไลด์ก่อนหน้า"
                  onClick={() => api?.scrollPrev()}
                  className="text-primary-foreground/80 hover:text-accent transition-base"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <div className="flex gap-1.5 px-1">
                  {displayVisuals.map((_, i) => (
                    <button
                      type="button"
                      key={i}
                      aria-label={`สไลด์ที่ ${i + 1}`}
                      onClick={() => api?.scrollTo(i)}
                      className={cn(
                        "h-2 rounded-full transition-all",
                        current === i
                          ? "w-7 bg-accent"
                          : "w-2 bg-primary-foreground/45 hover:bg-primary-foreground/80",
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="สไลด์ถัดไป"
                  onClick={() => api?.scrollNext()}
                  className="text-primary-foreground/80 hover:text-accent transition-base"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}
        </div>

        {/* Prominent Hero Festival Effects Layer */}
        <HeroFestivalLayer />

        {/* Split Showcase Content (when overlay mode) */}
        {!isImageOnly && (
          <div className="container relative z-10 py-10 sm:py-14 lg:py-20 pb-16 sm:pb-20 lg:pb-24">
            <div className="grid gap-8 lg:gap-10 lg:grid-cols-[1.18fr_0.82fr] items-center">
              {/* Left: Village identity, latest news pill & primary CTAs */}
              <div className="min-w-0 w-full space-y-5 animate-fade-in-up text-center lg:text-left">
                {breakingNews && !isAdminPreview && (
                  <Link
                    to={buildNewsPath(breakingNews.slug)}
                    className="group inline-flex items-center gap-2 max-w-full rounded-full bg-primary-deep/75 hover:bg-primary-deep/90 border border-accent/45 px-3.5 py-1.5 text-xs sm:text-sm text-primary-foreground backdrop-blur-md shadow-md transition-base overflow-hidden"
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent text-accent-foreground px-2.5 py-0.5 text-[11px] font-bold shrink-0">
                      <Megaphone className="h-3 w-3" />
                      ข่าวล่าสุด
                    </span>
                    <span className="truncate font-medium group-hover:text-accent transition-base min-w-0">
                      {breakingNews.title}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-accent shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                )}

                <div className="space-y-3">
                  <div className="inline-flex items-center justify-center lg:justify-start gap-2 text-accent font-medium text-xs sm:text-sm">
                    <MapPin className="h-4 w-4 shrink-0" />
                    <span>{SITE_INFO.shortAddress}</span>
                  </div>
                  <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl text-primary-foreground leading-[1.15] text-balance">
                    {settings.siteName}
                  </h1>
                  <p className="text-sm sm:text-lg text-primary-foreground/90 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                    {SITE_INFO.description}
                  </p>
                </div>

                {settings.heroShowCta && (
                  <div className="flex flex-wrap justify-center lg:justify-start gap-3 pt-1">
                    <Button asChild size="lg" variant="hero" className="rounded-xl sm:h-12 sm:px-8">
                      <Link to="/news">
                        <Newspaper className="h-5 w-5" />
                        อ่านข่าวสารล่าสุด
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button
                      asChild
                      size="lg"
                      variant="outlineGold"
                      className="rounded-xl sm:h-12 sm:px-8 bg-primary-deep/40 backdrop-blur-sm"
                    >
                      <Link to="/complaints">
                        <MessageSquareWarning className="h-5 w-5" />
                        แจ้งเรื่อง / ร้องเรียน
                      </Link>
                    </Button>
                  </div>
                )}
              </div>

              {/* Right: Prominent Village Headman Portrait Showcase (centered cleanly on mobile) */}
              <div
                className="min-w-0 w-full flex justify-center animate-fade-in-up"
                style={{ animationDelay: "120ms" }}
              >
                <HeadmanSpotlightCard profile={headman} variant="hero" />
              </div>
            </div>
          </div>
        )}

        {/* Golden accent bottom line */}
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gradient-gold z-10" />
      </section>

      {/* If admin selected image-only banner mode, still guarantee prominent Headman Showcase immediately below */}
      {isImageOnly && !isAdminPreview && (
        <HeadmanSpotlightCard profile={headman} variant="band" />
      )}
    </>
  );
};
