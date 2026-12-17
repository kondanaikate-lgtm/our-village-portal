import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Eye, Newspaper, Pin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ShareMenu } from "@/components/shared/ShareMenu";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { buildNewsPath, buildNewsShareUrl } from "@/lib/newsSlug";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface NewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  thumbnail_url: string | null;
  published_at: string | null;
  created_at: string;
  view_count: number;
  is_pinned?: boolean;
  category_id?: string | null;
  news_categories: { name: string; slug: string } | null;
}

const formatThaiDate = (date: string) => {
  try {
    const d = new Date(date);
    return d.toLocaleDateString("th-TH", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export const NewsSection = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("news_categories")
      .select("id,name,slug")
      .order("order_index", { ascending: true })
      .then(({ data }) => setCategories((data ?? []).slice(0, 6)));
  }, []);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      let query = supabase
        .from("news")
        .select(
          "id, title, slug, excerpt, thumbnail_url, published_at, created_at, view_count, is_pinned, category_id, news_categories(name, slug)",
        )
        .eq("is_published", true)
        .order("is_pinned", { ascending: false })
        .order("published_at", { ascending: false, nullsFirst: false })
        .order("created_at", { ascending: false })
        .limit(5);

      if (selectedCat !== "all") {
        query = query.eq("category_id", selectedCat);
      }

      const { data, error } = await query;
      if (!error && data) setItems(data as unknown as NewsItem[]);
      setLoading(false);
    };
    fetchNews();
  }, [selectedCat]);

  const lead = items[0];
  const secondary = items.slice(1, 5);

  return (
    <section className="py-14 md:py-20 bg-background">
      <div className="container">
        <ScrollReveal>
          <SectionHeader
            title="ข่าวประชาสัมพันธ์ล่าสุด"
            description="ติดตามประกาศ ข่าวด่วน และเรื่องราวความเคลื่อนไหวของพี่น้องชาวบ้านแซร์ออ ม.2"
            action={
              <Button asChild variant="outline" size="default" className="rounded-xl">
                <Link to="/news">
                  ดูข่าวทั้งหมด
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          />

          {/* Inline Category Filter Pills */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-7">
              <button
                type="button"
                onClick={() => setSelectedCat("all")}
                className={cn(
                  "px-4 py-1.5 text-sm font-medium rounded-full border transition-base",
                  selectedCat === "all"
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "bg-card border-border text-foreground hover:border-primary/60",
                )}
              >
                ข่าวทั้งหมด
              </button>
              {categories.map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setSelectedCat(cat.id)}
                  className={cn(
                    "px-4 py-1.5 text-sm font-medium rounded-full border transition-base",
                    selectedCat === cat.id
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card border-border text-foreground hover:border-primary/60",
                  )}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </ScrollReveal>

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="lg:col-span-7 h-[420px] rounded-2xl" />
            <div className="lg:col-span-5 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-2xl" />
              ))}
            </div>
          </div>
        ) : items.length === 0 ? (
          <Card className="p-12 text-center border-dashed rounded-2xl">
            <Newspaper className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
            <p className="text-base font-medium text-foreground">
              ยังไม่มีข่าวในหมวดหมู่นี้
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              ลองเลือกดูหมวดหมู่ "ข่าวทั้งหมด" หรือกลับมาตรวจสอบใหม่เร็ว ๆ นี้
            </p>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 items-stretch">
            {/* Lead Featured Story (Magazine Left Column) */}
            {lead && (
              <ScrollReveal className="lg:col-span-7 flex">
                <Card className="overflow-hidden w-full flex flex-col border-border/80 rounded-2xl shadow-md hover:shadow-elegant transition-smooth group">
                  <Link
                    to={buildNewsPath(lead.slug)}
                    className="relative aspect-[16/10] w-full overflow-hidden bg-secondary block"
                  >
                    {lead.thumbnail_url ? (
                      <img
                        src={lead.thumbnail_url}
                        alt={lead.title}
                        className="h-full w-full object-cover group-hover:scale-[1.04] transition-smooth"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-gradient-primary">
                        <Newspaper className="h-16 w-16 text-accent/70" />
                      </div>
                    )}
                    <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
                      {lead.is_pinned && (
                        <Badge className="bg-accent text-accent-foreground border-0 shadow-md font-semibold">
                          <Pin className="h-3 w-3 mr-1" /> ข่าวเด่นปักหมุด
                        </Badge>
                      )}
                      {lead.news_categories && (
                        <Badge className="bg-primary-deep/90 text-primary-foreground border border-accent/40 backdrop-blur-sm">
                          {lead.news_categories.name}
                        </Badge>
                      )}
                    </div>
                  </Link>

                  <div className="p-6 flex-1 flex flex-col">
                    <Link to={buildNewsPath(lead.slug)} className="block">
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-foreground leading-snug mb-3 group-hover:text-primary transition-base line-clamp-2">
                        {lead.title}
                      </h3>
                    </Link>
                    {lead.excerpt && (
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed line-clamp-3 mb-5 flex-1">
                        {lead.excerpt}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-4 mt-auto border-t border-border">
                      <div className="flex items-center gap-4 text-xs sm:text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-primary" />
                          {formatThaiDate(lead.published_at || lead.created_at)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Eye className="h-4 w-4 text-primary" />
                          {lead.view_count.toLocaleString("th-TH")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <ShareMenu
                          url={buildNewsShareUrl(lead.slug)}
                          title={lead.title}
                          excerpt={lead.excerpt}
                          triggerLabel="แชร์"
                          variant="secondary"
                          size="sm"
                        />
                        <Button asChild size="sm" variant="royal" className="rounded-lg">
                          <Link to={buildNewsPath(lead.slug)}>
                            อ่านต่อ <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              </ScrollReveal>
            )}

            {/* Right Stack of Secondary Stories */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {secondary.map((item, idx) => (
                <ScrollReveal key={item.id} delayMs={idx * 70}>
                  <Card className="overflow-hidden border-border/80 rounded-2xl hover:shadow-md hover:border-primary/35 transition-smooth group">
                    <div className="flex items-stretch gap-3.5 p-3">
                      <Link
                        to={buildNewsPath(item.slug)}
                        className="w-28 sm:w-32 shrink-0 aspect-[4/3] rounded-xl overflow-hidden bg-secondary block"
                      >
                        {item.thumbnail_url ? (
                          <img
                            src={item.thumbnail_url}
                            alt={item.title}
                            loading="lazy"
                            className="h-full w-full object-cover group-hover:scale-105 transition-smooth"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-gradient-primary">
                            <Newspaper className="h-7 w-7 text-accent/70" />
                          </div>
                        )}
                      </Link>

                      <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                        <div>
                          {item.news_categories && (
                            <span className="inline-block text-[11px] font-semibold text-primary bg-secondary px-2 py-0.5 rounded-md mb-1.5">
                              {item.news_categories.name}
                            </span>
                          )}
                          <Link to={buildNewsPath(item.slug)} className="block">
                            <h3 className="font-display font-semibold text-sm sm:text-base text-foreground leading-snug line-clamp-2 group-hover:text-primary transition-base">
                              {item.title}
                            </h3>
                          </Link>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-2 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1 truncate">
                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                            {formatThaiDate(item.published_at || item.created_at)}
                          </span>
                          <ShareMenu
                            url={buildNewsShareUrl(item.slug)}
                            title={item.title}
                            excerpt={item.excerpt}
                            iconOnly
                            variant="ghost"
                            className="h-7 w-7 text-muted-foreground hover:text-primary shrink-0"
                          />
                        </div>
                      </div>
                    </div>
                  </Card>
                </ScrollReveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
