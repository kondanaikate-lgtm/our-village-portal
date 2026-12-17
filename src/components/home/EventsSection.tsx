import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock, MapPin, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { differenceInCalendarDays, format } from "date-fns";
import { th } from "date-fns/locale";

interface EventItem {
  id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string | null;
  location: string | null;
  category: string | null;
}

function getCountdownBadge(date: Date): { label: string; urgent: boolean } {
  const days = differenceInCalendarDays(date, new Date());
  if (days <= 0) return { label: "วันนี้!", urgent: true };
  if (days === 1) return { label: "พรุ่งนี้", urgent: true };
  if (days <= 7) return { label: `อีก ${days} วัน`, urgent: false };
  return { label: `อีก ${days} วัน`, urgent: false };
}

export const EventsSection = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<EventItem | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("events")
        .select("id,title,description,start_at,end_at,location,category")
        .eq("is_published", true)
        .gte("start_at", new Date().toISOString())
        .order("start_at", { ascending: true })
        .limit(4);
      setEvents((data as EventItem[]) || []);
      setLoading(false);
    };
    load();
  }, []);

  if (!loading && events.length === 0) return null;

  return (
    <section className="py-14 md:py-20 bg-background">
      <div className="container">
        <ScrollReveal>
          <SectionHeader
            title="ปฏิทินกิจกรรมที่กำลังจะมาถึง"
            description="งานบุญ ประชุมหมู่บ้าน และกิจกรรมร่วมใจของชาวบ้านแซร์ออ ม.2"
            action={
              <Button asChild variant="outline" className="rounded-xl">
                <Link to="/events">
                  ดูปฏิทินทั้งหมด <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          />
        </ScrollReveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))
            : events.map((e, idx) => {
                const d = new Date(e.start_at);
                const countdown = getCountdownBadge(d);
                return (
                  <ScrollReveal key={e.id} delayMs={idx * 65}>
                    <button
                      type="button"
                      onClick={() => setSelected(e)}
                      className="w-full h-full text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-2xl"
                    >
                      <Card className="h-full rounded-2xl border-border/80 hover:shadow-elegant hover:-translate-y-1 hover:border-accent/60 transition-smooth">
                        <CardContent className="p-5 flex flex-col h-full">
                          <div className="flex items-start justify-between gap-2 mb-4">
                            <div className="shrink-0 text-center bg-gradient-primary text-primary-foreground rounded-xl px-3.5 py-2 min-w-[64px] shadow-sm">
                              <div className="text-2xl font-display font-extrabold leading-none tabular-nums">
                                {format(d, "d")}
                              </div>
                              <div className="text-xs text-accent font-semibold mt-1">
                                {format(d, "MMM", { locale: th })}
                              </div>
                            </div>

                            <Badge
                              className={
                                countdown.urgent
                                  ? "bg-accent text-accent-foreground border-0 font-semibold"
                                  : "bg-secondary text-primary border-0 font-medium"
                              }
                            >
                              {countdown.urgent && <Sparkles className="h-3 w-3 mr-1" />}
                              {countdown.label}
                            </Badge>
                          </div>

                          <h3 className="font-display font-bold text-base text-foreground group-hover:text-primary transition-base line-clamp-2 mb-3">
                            {e.title}
                          </h3>

                          <div className="text-xs text-muted-foreground mt-auto space-y-1.5 pt-3 border-t border-border">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-primary shrink-0" />
                              <span className="tabular-nums">{format(d, "HH:mm")} น.</span>
                            </div>
                            {e.location && (
                              <div className="flex items-center gap-1.5 truncate">
                                <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                                <span className="truncate">{e.location}</span>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </button>
                  </ScrollReveal>
                );
              })}
        </div>
      </div>

      {/* Event Preview Dialog */}
      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-lg rounded-2xl">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="font-display text-xl text-foreground leading-snug">
                  {selected.title}
                </DialogTitle>
                <DialogDescription className="flex flex-wrap gap-3 pt-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-primary" />
                    {format(new Date(selected.start_at), "d MMMM yyyy · HH:mm น.", { locale: th })}
                  </span>
                  {selected.location && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4 text-primary" />
                      {selected.location}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>
              {selected.description && (
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line pt-2">
                  {selected.description}
                </p>
              )}
              <div className="flex justify-end pt-3">
                <Button asChild variant="royal" size="sm" className="rounded-xl">
                  <Link to="/events">ดูปฏิทินกิจกรรมทั้งหมด</Link>
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
