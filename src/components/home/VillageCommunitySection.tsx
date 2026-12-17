import {
  AlertTriangle,
  Award,
  Building2,
  Flame,
  HeartPulse,
  Home,
  MapPin,
  Phone,
  ShieldAlert,
  Sprout,
  Users,
  Zap,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import type { EmergencyCategory, VillageStatIcon } from "@/config/villageInfo";
import { cn } from "@/lib/utils";

const STAT_ICON_MAP: Record<VillageStatIcon, typeof Home> = {
  home: Home,
  users: Users,
  map: MapPin,
  sprout: Sprout,
  award: Award,
  building: Building2,
};

const EMERGENCY_META: Record<
  EmergencyCategory,
  { icon: typeof Phone; badgeBg: string }
> = {
  headman: { icon: Phone, badgeBg: "bg-primary text-accent" },
  medical: { icon: HeartPulse, badgeBg: "bg-destructive/15 text-destructive" },
  police: { icon: ShieldAlert, badgeBg: "bg-info/15 text-info" },
  fire: { icon: Flame, badgeBg: "bg-warning/20 text-warning-foreground" },
  utility: { icon: Zap, badgeBg: "bg-accent/25 text-accent-foreground" },
  disaster: { icon: AlertTriangle, badgeBg: "bg-community/15 text-community" },
};

export const EmergencyQuickDialGrid = ({ compact = false }: { compact?: boolean }) => {
  const { emergencyContacts } = useThemeConfig();

  return (
    <div
      className={cn(
        "grid gap-3",
        compact ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3",
      )}
    >
      {emergencyContacts.map((item) => {
        const meta = EMERGENCY_META[item.category] ?? EMERGENCY_META.disaster;
        const Icon = meta.icon;
        const telHref = `tel:${item.phone.replace(/[^0-9+*#]/g, "")}`;
        return (
          <a
            key={item.id}
            href={telHref}
            className="group rounded-2xl border border-border/80 bg-card p-4 shadow-sm hover:shadow-md hover:border-primary/50 hover:-translate-y-0.5 transition-smooth flex items-center gap-3.5"
          >
            <span
              className={cn(
                "h-12 w-12 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105",
                meta.badgeBg,
              )}
            >
              <Icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-muted-foreground truncate">
                {item.name}
              </div>
              <div className="font-display font-extrabold text-xl text-primary group-hover:text-primary-glow tabular-nums leading-tight mt-0.5">
                {item.phone}
              </div>
              {item.note && (
                <div className="text-xs text-muted-foreground truncate mt-0.5">
                  {item.note}
                </div>
              )}
            </div>
            <span className="h-9 w-9 rounded-full bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center shrink-0 transition-base">
              <Phone className="h-4 w-4" />
            </span>
          </a>
        );
      })}
    </div>
  );
};

export const VillageCommunitySection = () => {
  const { villageStats } = useThemeConfig();

  return (
    <section className="py-14 md:py-20 bg-secondary/40 border-y border-border/70">
      <div className="container space-y-14">
        {/* Village Infographic Stats */}
        <ScrollReveal>
          <SectionHeader
            title="รู้จักหมู่บ้านแซร์ออ หมู่ที่ 2"
            description="ข้อมูลพื้นฐานและเอกลักษณ์ชุมชนบ้านแซร์ออ ตำบลแซร์ออ อำเภอวัฒนานคร จังหวัดสระแก้ว"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {villageStats.map((stat) => {
              const Icon = STAT_ICON_MAP[stat.icon] ?? Home;
              return (
                <Card
                  key={stat.id}
                  className="p-5 rounded-2xl border-border/80 bg-card shadow-sm hover:shadow-md transition-smooth"
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <span className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </span>
                    <span className="h-10 w-10 rounded-xl bg-secondary text-primary flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5" />
                    </span>
                  </div>
                  <div className="font-display font-extrabold text-2xl sm:text-3xl text-foreground tabular-nums leading-tight">
                    {stat.value}
                  </div>
                  {stat.unit && (
                    <div className="text-xs sm:text-sm text-muted-foreground mt-1.5">
                      {stat.unit}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Emergency Quick Dial */}
        <ScrollReveal delayMs={80}>
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
                  ศูนย์รวมเบอร์โทรฉุกเฉิน (กดโทรได้ทันที)
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                  แตะที่การ์ดเพื่อโทรออกได้ทันทีบนมือถือ — แนะนำบันทึกหน้าเว็บไว้หน้าจอหลักเพื่อใช้งานยามฉุกเฉิน
                </p>
              </div>
            </div>
            <EmergencyQuickDialGrid />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
