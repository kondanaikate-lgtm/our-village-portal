import { Link } from "react-router-dom";
import {
  Calendar,
  FileText,
  Images,
  MessageSquareWarning,
  Newspaper,
  ShoppingBag,
} from "lucide-react";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { cn } from "@/lib/utils";

const QUICK_SERVICES = [
  {
    title: "ข่าวประชาสัมพันธ์",
    subtitle: "ประกาศและข่าวล่าสุด",
    href: "/news",
    icon: Newspaper,
    iconBg: "bg-primary/12 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
  },
  {
    title: "แจ้งเหตุ / ร้องเรียน",
    subtitle: "ส่งเรื่องถึงผู้ใหญ่บ้าน",
    href: "/complaints",
    icon: MessageSquareWarning,
    iconBg: "bg-destructive/12 text-destructive group-hover:bg-destructive group-hover:text-destructive-foreground",
  },
  {
    title: "เอกสารดาวน์โหลด",
    subtitle: "แบบฟอร์มและประกาศ",
    href: "/services/documents",
    icon: FileText,
    iconBg: "bg-accent/20 text-accent-foreground group-hover:bg-accent group-hover:text-accent-foreground",
  },
  {
    title: "สินค้า OTOP ชุมชน",
    subtitle: "อุดหนุนของดีบ้านแซร์ออ",
    href: "/services/otop",
    icon: ShoppingBag,
    iconBg: "bg-community/15 text-community group-hover:bg-community group-hover:text-community-foreground",
  },
  {
    title: "ปฏิทินกิจกรรม",
    subtitle: "งานบุญและประชุมหมู่บ้าน",
    href: "/events",
    icon: Calendar,
    iconBg: "bg-info/15 text-info group-hover:bg-info group-hover:text-info-foreground",
  },
  {
    title: "แกลเลอรี่ภาพ",
    subtitle: "บรรยากาศและกิจกรรม",
    href: "/gallery",
    icon: Images,
    iconBg: "bg-primary/12 text-primary group-hover:bg-primary group-hover:text-primary-foreground",
  },
];

export const QuickActionsBar = () => {
  const { settings } = useSiteSettings();
  const overlapHero = settings.heroLayout !== "image-only";

  return (
    <section
      aria-label="เมนูลัดบริการประชาชน"
      className={cn(
        "relative z-20",
        overlapHero ? "-mt-10 pb-6" : "py-8 bg-secondary/40",
      )}
    >
      <div className="container">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {QUICK_SERVICES.map((svc) => {
            const Icon = svc.icon;
            return (
              <Link
                key={svc.href}
                to={svc.href}
                className="group rounded-2xl bg-card border border-border/80 p-4 shadow-md hover:shadow-elegant hover:-translate-y-1 hover:border-accent/60 transition-smooth flex flex-col items-center text-center"
              >
                <span
                  className={cn(
                    "h-12 w-12 sm:h-13 sm:w-13 rounded-2xl flex items-center justify-center mb-3 transition-smooth",
                    svc.iconBg,
                  )}
                >
                  <Icon className="h-6 w-6" />
                </span>
                <span className="font-display font-bold text-sm sm:text-base text-foreground group-hover:text-primary transition-base leading-snug">
                  {svc.title}
                </span>
                <span className="text-xs text-muted-foreground mt-1 line-clamp-1">
                  {svc.subtitle}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};
