import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Eye,
  Newspaper,
  Pin,
  ZoomIn,
} from "lucide-react";
import { Helmet } from "react-helmet-async";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ShareMenu } from "@/components/shared/ShareMenu";
import { NewsAudioPlayer } from "@/components/news/NewsAudioPlayer";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { supabase } from "@/integrations/supabase/client";
import { buildNewsPath, buildNewsShareUrl, isUuidLike, normalizeSlugParam } from "@/lib/newsSlug";
import { sanitizeRichHtml } from "@/lib/sanitizeHtml";

interface NewsDetailRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  thumbnail_url: string | null;
  published_at: string | null;
  created_at: string;
  view_count: number;
  is_pinned: boolean;
  news_categories: { name: string; slug: string } | null;
  image_urls: string[] | null;
}

interface RelatedNewsRow {
  id: string;
  title: string;
  slug: string;
  thumbnail_url: string | null;
  published_at: string | null;
  created_at: string;
  news_categories: { name: string; slug: string } | null;
}

const formatThaiDate = (date: string) => {
  try {
    return new Date(date).toLocaleDateString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

const NEWS_SELECT =
  "id,title,slug,excerpt,content,thumbnail_url,published_at,created_at,view_count,is_pinned,image_urls,news_categories(name,slug)";

const NewsDetailPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const [item, setItem] = useState<NewsDetailRow | null>(null);
  const [related, setRelated] = useState<RelatedNewsRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [readProgress, setReadProgress] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return setReadProgress(0);
      setReadProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!slug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const load = async () => {
      setLoading(true);
      setNotFound(false);
      setItem(null);

      try {
        const normalized = normalizeSlugParam(slug);
        let found: NewsDetailRow | null = null;

        if (normalized) {
          const { data } = await supabase
            .from("news")
            .select(NEWS_SELECT)
            .eq("slug", normalized)
            .eq("is_published", true)
            .maybeSingle();
          if (data) found = data as unknown as NewsDetailRow;
        }

        if (!found && slug !== normalized) {
          const { data } = await supabase
            .from("news")
            .select(NEWS_SELECT)
            .eq("slug", slug)
            .eq("is_published", true)
            .maybeSingle();
          if (data) found = data as unknown as NewsDetailRow;
        }

        if (!found && isUuidLike(normalized)) {
          const { data } = await supabase
            .from("news")
            .select(NEWS_SELECT)
            .eq("id", normalized)
            .eq("is_published", true)
            .maybeSingle();
          if (data) found = data as unknown as NewsDetailRow;
        }

        if (!found) {
          setNotFound(true);
          return;
        }

        setItem(found);

        document.title = `${found.title} | ข่าวสารหมู่บ้านแซร์ออ`;
        const meta =
          document.querySelector('meta[name="description"]') ||
          Object.assign(document.createElement("meta"), { name: "description" });
        meta.setAttribute("content", found.excerpt ?? found.title);
        if (!meta.parentElement) document.head.appendChild(meta);

        // Load related latest news
        const { data: relData } = await supabase
          .from("news")
          .select("id,title,slug,thumbnail_url,published_at,created_at,news_categories(name,slug)")
          .eq("is_published", true)
          .neq("id", found.id)
          .order("published_at", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false })
          .limit(3);
        setRelated((relData ?? []) as unknown as RelatedNewsRow[]);

        // Increment view count (best-effort)
        await supabase
          .from("news")
          .update({ view_count: found.view_count + 1 })
          .eq("id", found.id);
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    load();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const shareUrl = item
    ? buildNewsShareUrl(item.slug)
    : typeof window !== "undefined"
      ? window.location.href
      : "";

  const galleryImages = item?.image_urls ?? [];

  if (loading) {
    return (
      <SiteLayout>
        <div className="container py-10 space-y-4 max-w-4xl">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-72 w-full rounded-xl" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </SiteLayout>
    );
  }

  if (notFound || !item) {
    return (
      <SiteLayout>
        <div className="container py-20 text-center max-w-lg">
          <div className="h-16 w-16 rounded-2xl bg-secondary flex items-center justify-center mx-auto mb-4">
            <Newspaper className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-display text-2xl font-bold mb-2">ไม่พบข่าวที่ค้นหา</h1>
          <p className="text-muted-foreground mb-6">
            ลิงก์ข่าวอาจมีการเปลี่ยนแปลง ข่าวถูกลบ หรือยังไม่ได้เผยแพร่
          </p>
          <Button asChild variant="royal">
            <Link to="/news">
              <ArrowLeft className="h-4 w-4" /> กลับไปหน้าข่าวสารทั้งหมด
            </Link>
          </Button>
        </div>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <Helmet>
        <title>{`${item.title} | ข่าวสารหมู่บ้านแซร์ออ`}</title>
        <meta name="description" content={item.excerpt ?? item.title} />
        <link rel="canonical" href={shareUrl} />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={item.title} />
        <meta property="og:description" content={item.excerpt ?? item.title} />
        <meta property="og:url" content={shareUrl} />
        {item.thumbnail_url && <meta property="og:image" content={item.thumbnail_url} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={item.title} />
        <meta name="twitter:description" content={item.excerpt ?? item.title} />
        {item.thumbnail_url && <meta name="twitter:image" content={item.thumbnail_url} />}
      </Helmet>

      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 z-[60] h-1 bg-transparent pointer-events-none">
        <div
          className="h-full bg-gradient-gold transition-[width] duration-150 ease-out"
          style={{ width: `${readProgress}%` }}
        />
      </div>

      <article className="bg-background">
        <header className="bg-gradient-primary text-primary-foreground py-10 md:py-14 ribbon-gold">
          <div className="container max-w-4xl">
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-glow mb-5 transition-base font-medium"
            >
              <ArrowLeft className="h-4 w-4" /> กลับไปหน้าข่าวสาร
            </Link>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {item.news_categories && (
                <Badge className="bg-accent text-accent-foreground border-0 font-semibold">
                  {item.news_categories.name}
                </Badge>
              )}
              {item.is_pinned && (
                <Badge variant="outline" className="border-accent text-accent">
                  <Pin className="h-3 w-3 mr-1" /> ปักหมุด
                </Badge>
              )}
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl leading-snug mb-5 text-balance">
              {item.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-primary-foreground/85">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-accent" />
                {formatThaiDate(item.published_at || item.created_at)}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Eye className="h-4 w-4 text-accent" />
                {(item.view_count + 1).toLocaleString("th-TH")} ครั้ง
              </span>
              <div className="ml-auto">
                <ShareMenu
                  url={shareUrl}
                  title={item.title}
                  excerpt={item.excerpt}
                  triggerLabel="แชร์ข่าว"
                  variant="gold"
                  size="sm"
                />
              </div>
            </div>
          </div>
        </header>

        <div className="container max-w-4xl py-10 md:py-14">
          {item.thumbnail_url && (
            <div className="overflow-hidden rounded-2xl mb-8 border border-border/70 shadow-md bg-muted">
              <img
                src={item.thumbnail_url}
                alt={item.title}
                className="w-full h-auto max-h-[540px] object-cover"
              />
            </div>
          )}

          <NewsAudioPlayer
            title={item.title}
            excerpt={item.excerpt}
            contentHtml={item.content}
          />

          {item.excerpt && (
            <p className="text-base md:text-lg text-foreground/90 leading-relaxed bg-secondary/70 border border-border rounded-xl p-5 mb-8 font-medium">
              {item.excerpt}
            </p>
          )}

          <div
            className="prose prose-base sm:prose-lg max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary hover:prose-a:text-accent prose-img:rounded-xl leading-relaxed"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(item.content) }}
          />

          {galleryImages.length > 0 && (
            <section className="mt-12">
              <h2 className="font-display text-xl md:text-2xl font-bold mb-4 text-foreground">
                รูปภาพประกอบ ({galleryImages.length} รูป)
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {galleryImages.map((url, idx) => (
                  <button
                    type="button"
                    key={`${url}-${idx}`}
                    onClick={() => setLightboxIdx(idx)}
                    className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <img
                      src={url}
                      alt={`${item.title} - รูปที่ ${idx + 1}`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-primary-deep/0 group-hover:bg-primary-deep/30 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity h-10 w-10 rounded-full bg-background/90 text-primary flex items-center justify-center shadow">
                        <ZoomIn className="h-5 w-5" />
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="mt-12 pt-8 border-t border-border flex justify-between items-center gap-4 flex-wrap">
            <Button asChild variant="outline">
              <Link to="/news">
                <ArrowLeft className="h-4 w-4" /> ดูข่าวทั้งหมด
              </Link>
            </Button>
            <ShareMenu
              url={shareUrl}
              title={item.title}
              excerpt={item.excerpt}
              triggerLabel="แชร์ข่าวนี้ให้เพื่อนบ้าน"
              variant="hero"
              size="default"
            />
          </div>

          {related.length > 0 && (
            <section className="mt-14 pt-10 border-t border-border">
              <h2 className="font-display text-xl md:text-2xl font-bold mb-5 text-foreground">
                ข่าวประชาสัมพันธ์อื่น ๆ
              </h2>
              <div className="grid gap-5 sm:grid-cols-3">
                {related.map((r) => (
                  <Link key={r.id} to={buildNewsPath(r.slug)} className="group">
                    <Card className="overflow-hidden h-full border-border/70 hover:shadow-md transition-smooth">
                      <div className="aspect-[16/10] bg-secondary overflow-hidden">
                        {r.thumbnail_url ? (
                          <img
                            src={r.thumbnail_url}
                            alt={r.title}
                            loading="lazy"
                            className="h-full w-full object-cover group-hover:scale-105 transition-smooth"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-gradient-primary">
                            <Newspaper className="h-8 w-8 text-accent/70" />
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-base">
                          {r.title}
                        </h3>
                        <p className="text-xs text-muted-foreground mt-2">
                          {formatThaiDate(r.published_at || r.created_at)}
                        </p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>

      {/* Gallery Lightbox */}
      <Dialog open={lightboxIdx !== null} onOpenChange={(o) => !o && setLightboxIdx(null)}>
        <DialogContent className="max-w-4xl p-3 sm:p-4 bg-primary-deep/95 border-accent/30 text-primary-foreground">
          <DialogTitle className="text-sm font-medium text-primary-foreground/90 pr-8 truncate">
            {lightboxIdx !== null
              ? `${item.title} — รูปที่ ${lightboxIdx + 1} / ${galleryImages.length}`
              : item.title}
          </DialogTitle>
          {lightboxIdx !== null && galleryImages[lightboxIdx] && (
            <div className="relative flex items-center justify-center">
              <img
                src={galleryImages[lightboxIdx]}
                alt={`${item.title} - รูปที่ ${lightboxIdx + 1}`}
                className="max-h-[75vh] w-auto rounded-lg object-contain mx-auto"
              />
              {galleryImages.length > 1 && (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label="รูปก่อนหน้า"
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full shadow-lg"
                    onClick={() =>
                      setLightboxIdx((lightboxIdx - 1 + galleryImages.length) % galleryImages.length)
                    }
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    aria-label="รูปถัดไป"
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full shadow-lg"
                    onClick={() => setLightboxIdx((lightboxIdx + 1) % galleryImages.length)}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </SiteLayout>
  );
};

export default NewsDetailPage;
