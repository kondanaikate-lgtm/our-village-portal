import { useEffect, useState } from "react";
import { Clock, Facebook, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { VillageMapCard } from "@/components/shared/VillageMapCard";
import { EmergencyQuickDialGrid } from "@/components/home/VillageCommunitySection";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { SITE_INFO } from "@/config/site";
import { useVillageInfo } from "@/hooks/use-village-info";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { sanitizeRichHtml } from "@/lib/sanitizeHtml";
import { cn } from "@/lib/utils";

interface SocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon_name: string | null;
}

const iconFor = (name: string | null, platform: string) => {
  const key = `${name ?? ""} ${platform}`.toLowerCase();
  if (key.includes("facebook")) return Facebook;
  if (key.includes("line") || key.includes("message")) return MessageCircle;
  return Mail;
};

const Contact = () => {
  const [links, setLinks] = useState<SocialLink[]>([]);
  const { data: vi } = useVillageInfo(["contact-info", "contact-hours"]);
  const { settings } = useSiteSettings();
  const { mapConfig } = useThemeConfig();
  const contactInfo = vi["contact-info"]?.content?.trim();
  const contactHours = vi["contact-hours"]?.content?.trim();

  useEffect(() => {
    document.title = `ติดต่อเรา | ${SITE_INFO.villageName}`;
    supabase
      .from("social_links")
      .select("id,platform,label,url,icon_name")
      .eq("is_active", true)
      .order("order_index", { ascending: true })
      .then(({ data }) => setLinks((data ?? []) as SocialLink[]));
  }, []);

  return (
    <SiteLayout>
      <section className="bg-gradient-primary text-primary-foreground py-12 md:py-16 ribbon-gold">
        <div className="container">
          <h1 className="font-display font-bold text-3xl md:text-4xl">ติดต่อหมู่บ้านแซร์ออ</h1>
          <p className="text-primary-foreground/85 text-sm md:text-base mt-2 max-w-2xl">
            ช่องทางติดต่อผู้ใหญ่บ้าน แผนที่นำทาง Google Maps และช่องทางออนไลน์ของหมู่บ้าน
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-background">
        <div
          className={cn(
            "container grid gap-6",
            settings.contactLayout === "two-column" && settings.contactMapPosition === "right"
              ? "lg:grid-cols-[1fr_1.25fr]"
              : "grid-cols-1",
          )}
        >
          <div className="space-y-4">
            <Card className="p-6 border-border/80 rounded-2xl">
              <h2 className="font-display font-bold text-xl mb-4">ข้อมูลติดต่อ</h2>
              {contactInfo ? (
                <div
                  className="text-sm prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(contactInfo) }}
                />
              ) : (
                <div className="space-y-4 text-sm">
                  <div className="flex gap-3">
                    <MapPin className="h-5 w-5 text-primary shrink-0" />
                    <span>{SITE_INFO.fullAddress}</span>
                  </div>
                  <a
                    href={`tel:${SITE_INFO.headman.phoneRaw}`}
                    className="flex gap-3 hover:text-primary font-medium"
                  >
                    <Phone className="h-5 w-5 text-primary shrink-0" />
                    <span className="tabular-nums">{SITE_INFO.headman.phone}</span>
                  </a>
                  <div className="flex gap-3">
                    <Mail className="h-5 w-5 text-primary shrink-0" />
                    <span>contact@village.local</span>
                  </div>
                </div>
              )}
            </Card>

            {contactHours && (
              <Card className="p-6 border-border/80 rounded-2xl">
                <h2 className="font-display font-bold text-xl mb-3 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" /> เวลาทำการ
                </h2>
                <div
                  className="text-sm prose prose-sm max-w-none"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(contactHours) }}
                />
              </Card>
            )}

            <Card className="p-6 border-border/80 rounded-2xl">
              <h2 className="font-display font-bold text-xl mb-2">ผู้ใหญ่บ้าน</h2>
              <p className="font-semibold text-foreground">{SITE_INFO.headman.name}</p>
              <p className="text-sm text-muted-foreground mb-4">{SITE_INFO.headman.position}</p>
              <Button asChild variant="royal" className="rounded-xl">
                <a href={`tel:${SITE_INFO.headman.phoneRaw}`}>
                  <Phone className="h-4 w-4" /> โทรหาผู้ใหญ่บ้าน
                </a>
              </Button>
            </Card>
          </div>

          <div className="space-y-4">
            <VillageMapCard config={mapConfig} heightClass="h-[340px] sm:h-[380px]" />

            {links.length > 0 && (
              <Card className="p-6 border-border/80 rounded-2xl">
                <h2 className="font-display font-bold text-xl mb-4">ช่องทางออนไลน์</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {links.map((link) => {
                    const Icon = iconFor(link.icon_name, link.platform);
                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-xl border border-border p-3.5 hover:border-primary hover:bg-secondary transition-base"
                      >
                        <Icon className="h-5 w-5 text-primary shrink-0" />
                        <span className="font-medium text-sm">{link.label}</span>
                      </a>
                    );
                  })}
                </div>
              </Card>
            )}
          </div>
        </div>

        <div className="container mt-10 space-y-4">
          <h2 className="font-display font-bold text-2xl text-foreground">
            เบอร์โทรฉุกเฉินและสายด่วน (กดโทรออกได้ทันที)
          </h2>
          <EmergencyQuickDialGrid compact />
        </div>
      </section>
    </SiteLayout>
  );
};

export default Contact;
