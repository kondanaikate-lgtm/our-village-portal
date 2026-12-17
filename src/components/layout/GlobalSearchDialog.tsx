import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  FileText,
  Loader2,
  MapPin,
  MessageSquareWarning,
  Newspaper,
  Search,
  ShoppingBag,
  Users,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { buildNewsPath } from "@/lib/newsSlug";

interface SearchResultItem {
  id: string;
  label: string;
  sublabel?: string;
  href: string;
  kind: "news" | "event" | "otop" | "personnel";
}

const QUICK_DESTINATIONS = [
  { label: "ข่าวประชาสัมพันธ์ทั้งหมด", href: "/news", icon: Newspaper },
  { label: "แจ้งเหตุ / ร้องเรียนถึงผู้ใหญ่บ้าน", href: "/complaints", icon: MessageSquareWarning },
  { label: "ทำเนียบผู้นำและคณะกรรมการ", href: "/about/personnel", icon: Users },
  { label: "เอกสารดาวน์โหลด", href: "/services/documents", icon: FileText },
  { label: "สินค้า OTOP ชุมชน", href: "/services/otop", icon: ShoppingBag },
  { label: "แผนที่และติดต่อหมู่บ้าน", href: "/contact", icon: MapPin },
];

interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GlobalSearchDialog = ({ open, onOpenChange }: GlobalSearchDialogProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResultItem[]>([]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setResults([]);
      return;
    }
  }, [open]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      const pattern = `%${trimmed}%`;
      const [newsRes, eventsRes, otopRes, peopleRes] = await Promise.all([
        supabase
          .from("news")
          .select("id,title,slug")
          .eq("is_published", true)
          .ilike("title", pattern)
          .limit(4),
        supabase
          .from("events")
          .select("id,title,location")
          .eq("is_published", true)
          .ilike("title", pattern)
          .limit(3),
        supabase
          .from("otop_products")
          .select("id,name,price")
          .eq("is_active", true)
          .ilike("name", pattern)
          .limit(3),
        supabase
          .from("personnel")
          .select("id,name,position")
          .eq("is_active", true)
          .or(`name.ilike.${pattern},position.ilike.${pattern}`)
          .limit(3),
      ]);

      const merged: SearchResultItem[] = [
        ...(newsRes.data ?? []).map((n) => ({
          id: `news-${n.id}`,
          label: n.title,
          sublabel: "ข่าวประชาสัมพันธ์",
          href: buildNewsPath(n.slug),
          kind: "news" as const,
        })),
        ...(eventsRes.data ?? []).map((e) => ({
          id: `event-${e.id}`,
          label: e.title,
          sublabel: e.location ? `กิจกรรม · ${e.location}` : "ปฏิทินกิจกรรม",
          href: "/events",
          kind: "event" as const,
        })),
        ...(otopRes.data ?? []).map((o) => ({
          id: `otop-${o.id}`,
          label: o.name,
          sublabel: o.price ? `สินค้า OTOP · ฿${Number(o.price).toLocaleString("th-TH")}` : "สินค้า OTOP",
          href: "/services/otop",
          kind: "otop" as const,
        })),
        ...(peopleRes.data ?? []).map((p) => ({
          id: `person-${p.id}`,
          label: p.name,
          sublabel: p.position,
          href: "/about/personnel",
          kind: "personnel" as const,
        })),
      ];

      setResults(merged);
      setLoading(false);
    }, 260);

    return () => clearTimeout(timer);
  }, [query]);

  const go = (href: string) => {
    onOpenChange(false);
    navigate(href);
  };

  const iconFor = (kind: SearchResultItem["kind"]) => {
    switch (kind) {
      case "news":
        return Newspaper;
      case "event":
        return Calendar;
      case "otop":
        return ShoppingBag;
      case "personnel":
        return Users;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 gap-0 overflow-hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>ค้นหาข้อมูลภายในเว็บไซต์</DialogTitle>
          <DialogDescription>ค้นหาข่าวสาร กิจกรรม สินค้าชุมชน และบุคลากร</DialogDescription>
        </DialogHeader>
        <div className="flex items-center border-b border-border px-4 py-3 gap-2.5">
          <Search className="h-5 w-5 text-primary shrink-0" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="พิมพ์คำค้นหา เช่น ประชุม, ผู้ใหญ่บ้าน, OTOP..."
            className="border-0 shadow-none focus-visible:ring-0 px-0 text-base h-9"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-2">
          {query.trim() ? (
            results.length > 0 ? (
              <div className="space-y-1">
                <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                  ผลการค้นหา ({results.length} รายการ)
                </p>
                {results.map((r) => {
                  const Icon = iconFor(r.kind);
                  return (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => go(r.href)}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-secondary transition-base"
                    >
                      <span className="h-9 w-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-foreground truncate">{r.label}</div>
                        {r.sublabel && (
                          <div className="text-xs text-muted-foreground truncate">{r.sublabel}</div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : !loading ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                ไม่พบข้อมูลที่ตรงกับ "{query.trim()}"
              </div>
            ) : null
          ) : (
            <div className="space-y-1">
              <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
                เมนูลัดยอดนิยม
              </p>
              {QUICK_DESTINATIONS.map((dest) => {
                const Icon = dest.icon;
                return (
                  <button
                    type="button"
                    key={dest.href}
                    onClick={() => go(dest.href)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-secondary transition-base"
                  >
                    <span className="h-8 w-8 rounded-lg bg-secondary text-primary flex items-center justify-center shrink-0">
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="text-sm font-medium text-foreground">{dest.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
