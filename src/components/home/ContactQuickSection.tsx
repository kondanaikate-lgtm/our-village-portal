import { Link } from "react-router-dom";
import {
  Calendar,
  FileText,
  HelpCircle,
  MapPin,
  MessageSquareWarning,
  Phone,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { VillageMapCard } from "@/components/shared/VillageMapCard";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { SITE_INFO } from "@/config/site";

const QUICK_LINKS = [
  {
    icon: MessageSquareWarning,
    title: "ร้องเรียน / ร้องทุกข์",
    description: "แจ้งปัญหาไฟฟ้า ประปา ถนน หรือเรื่องด่วนถึงผู้ใหญ่บ้าน",
    href: "/complaints",
  },
  {
    icon: FileText,
    title: "เอกสารดาวน์โหลด",
    description: "แบบฟอร์มคำร้องและหนังสือประกาศสำคัญของหมู่บ้าน",
    href: "/services/documents",
  },
  {
    icon: Calendar,
    title: "ปฏิทินกิจกรรม",
    description: "ตรวจสอบกำหนดการประชุม งานบุญ และกิจกรรมชุมชน",
    href: "/events",
  },
  {
    icon: HelpCircle,
    title: "คำถามที่พบบ่อย",
    description: "รวมคำตอบสำหรับบริการและการติดต่อในชีวิตประจำวัน",
    href: "/faq",
  },
];

export const ContactQuickSection = () => {
  const { mapConfig } = useThemeConfig();

  return (
    <section className="py-14 md:py-20 bg-background">
      <div className="container space-y-10">
        <div className="grid gap-8 lg:grid-cols-5 items-stretch">
          {/* Contact card */}
          <ScrollReveal className="lg:col-span-2 flex">
            <Card className="w-full p-7 sm:p-8 bg-gradient-primary text-primary-foreground border-0 rounded-3xl shadow-elegant relative overflow-hidden flex flex-col justify-between">
              <div
                aria-hidden="true"
                className="absolute top-0 right-0 w-44 h-44 bg-accent/15 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"
              />
              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 border border-accent/35 mb-4">
                  <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                  <span className="text-xs text-accent font-semibold">
                    สายด่วนหมู่บ้าน
                  </span>
                </div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl mb-2 text-balance">
                  ผู้ใหญ่บ้านพร้อมรับฟังทุกเรื่อง
                </h2>
                <p className="text-sm text-primary-foreground/85 mb-6 leading-relaxed">
                  ติดต่อ {SITE_INFO.headman.name} {SITE_INFO.headman.position} บ้านแซร์ออ ได้โดยตรง
                </p>

                <div className="space-y-3 mb-6">
                  <a
                    href={`tel:${SITE_INFO.headman.phoneRaw}`}
                    className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-primary-foreground/10 hover:bg-accent/20 border border-primary-foreground/10 transition-base"
                  >
                    <div className="h-11 w-11 rounded-xl bg-accent flex items-center justify-center text-accent-foreground shrink-0 shadow-sm">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-primary-foreground/75">
                        เบอร์โทรศัพท์ผู้ใหญ่บ้าน
                      </div>
                      <div className="font-display font-bold text-lg text-accent tabular-nums">
                        {SITE_INFO.headman.phone}
                      </div>
                    </div>
                  </a>
                  <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-primary-foreground/10 border border-primary-foreground/10">
                    <div className="h-11 w-11 rounded-xl bg-accent flex items-center justify-center text-accent-foreground shrink-0 shadow-sm">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-primary-foreground/75">ที่ตั้งหมู่บ้าน</div>
                      <div className="text-sm leading-snug text-primary-foreground/95">
                        {SITE_INFO.fullAddress}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <Button asChild variant="hero" className="w-full sm:w-auto rounded-xl relative">
                <Link to="/contact">ดูช่องทางติดต่อทั้งหมด</Link>
              </Button>
            </Card>
          </ScrollReveal>

          {/* Quick links grid */}
          <ScrollReveal className="lg:col-span-3 flex flex-col justify-center" delayMs={80}>
            <div className="mb-6">
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground mb-2">
                บริการประชาชนออนไลน์
              </h2>
              <p className="text-sm sm:text-base text-muted-foreground">
                เลือกบริการที่ต้องการได้ทันที สะดวก รวดเร็ว ใช้งานง่ายทั้งบนมือถือและคอมพิวเตอร์
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <Link key={link.href} to={link.href} className="group">
                    <Card className="p-5 h-full rounded-2xl hover:shadow-md hover:border-accent/60 hover:-translate-y-0.5 transition-smooth border-border/80">
                      <div className="flex items-start gap-3.5">
                        <div className="h-12 w-12 rounded-xl bg-secondary group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center shrink-0 transition-smooth">
                          <Icon className="h-5 w-5 text-primary group-hover:text-accent" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display font-bold text-base text-foreground group-hover:text-primary transition-base mb-1">
                            {link.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                            {link.description}
                          </p>
                        </div>
                      </div>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </ScrollReveal>
        </div>

        {/* Google Maps Feature (Editable from SettingsAdmin) */}
        {mapConfig.showOnHome && (
          <ScrollReveal delayMs={120}>
            <div className="space-y-4">
              <div>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-foreground">
                  แผนที่ตั้งหมู่บ้านและเส้นทางนำทาง
                </h2>
                <p className="text-sm sm:text-base text-muted-foreground mt-1">
                  ดูตำแหน่งพิกัดจริงของหมู่บ้านแซร์ออ หมู่ที่ 2 หรือกดเปิดนำทางผ่าน Google Maps ได้ทันที
                </p>
              </div>
              <VillageMapCard config={mapConfig} />
            </div>
          </ScrollReveal>
        )}
      </div>
    </section>
  );
};
