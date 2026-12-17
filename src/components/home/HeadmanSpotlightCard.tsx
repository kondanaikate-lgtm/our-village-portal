import { Link } from "react-router-dom";
import { Award, MessageSquareWarning, Phone, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE_INFO } from "@/config/site";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { FestiveLeaderFrame } from "./FestiveLeaderFrame";
import { cn } from "@/lib/utils";

export interface HeadmanProfile {
  name: string;
  position: string;
  department?: string | null;
  phone?: string | null;
  bio?: string | null;
  image_url?: string | null;
}

interface HeadmanSpotlightCardProps {
  profile: HeadmanProfile;
  variant?: "hero" | "band";
}

export const HeadmanSpotlightCard = ({
  profile,
  variant = "hero",
}: HeadmanSpotlightCardProps) => {
  const { themeConfig } = useThemeConfig();
  const phoneDisplay = profile.phone || SITE_INFO.headman.phone;
  const phoneRaw = phoneDisplay.replace(/[^0-9+]/g, "") || SITE_INFO.headman.phoneRaw;

  if (variant === "band") {
    return (
      <section className="py-10 bg-gradient-primary text-primary-foreground relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/15 blur-3xl pointer-events-none"
        />
        <div className="container relative">
          <div className="grid gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[280px_1fr] items-center rounded-3xl bg-primary-deep/45 border border-accent/35 p-5 sm:p-8 shadow-elegant backdrop-blur-sm">
            <div className="relative mx-auto w-full max-w-[220px] sm:max-w-[260px]">
              <FestiveLeaderFrame
                preset={themeConfig.preset}
                enabled={themeConfig.showFestiveFrame}
              />
              <div className="relative aspect-[4/5] rounded-[1.5rem] overflow-hidden ring-4 ring-accent/70 shadow-gold bg-primary-deep">
                {profile.image_url ? (
                  <img
                    src={profile.image_url}
                    alt={profile.name}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center bg-gradient-primary">
                    <User className="h-24 w-24 text-accent/60" />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold shadow-sm">
                <Award className="h-3.5 w-3.5" />
                {profile.position}
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-primary-foreground leading-tight">
                {profile.name}
              </h2>
              <p className="text-sm sm:text-base text-primary-foreground/90 leading-relaxed max-w-2xl">
                {profile.bio?.trim() ||
                  "พร้อมรับฟังทุกปัญหาและดูแลความเป็นอยู่ของพี่น้องชาวบ้านแซร์ออ หมู่ที่ 2 อย่างใกล้ชิด เพื่อร่วมกันพัฒนาชุมชนของเราให้น่าอยู่และเข้มแข็ง"}
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-3 pt-2">
                <Button asChild size="lg" variant="hero" className="rounded-xl">
                  <a href={`tel:${phoneRaw}`}>
                    <Phone className="h-4 w-4" />
                    โทรสายตรง {phoneDisplay}
                  </a>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outlineGold"
                  className="rounded-xl bg-primary-deep/30"
                >
                  <Link to="/complaints">
                    <MessageSquareWarning className="h-4 w-4" />
                    แจ้งเรื่องถึงผู้ใหญ่บ้าน
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="rounded-xl text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                >
                  <Link to="/about/personnel">
                    <Users className="h-4 w-4" />
                    ทำเนียบผู้นำทั้งหมด
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[272px] sm:max-w-[330px] lg:max-w-[375px] pointer-events-auto pt-2">
      {/* Subtle golden halo behind card */}
      <div
        aria-hidden="true"
        className="absolute -inset-2 rounded-[1.75rem] bg-gradient-gold opacity-25 blur-xl pointer-events-none"
      />

      {/* Bespoke Festival Ornamental Frame */}
      <FestiveLeaderFrame
        preset={themeConfig.preset}
        enabled={themeConfig.showFestiveFrame}
      />

      <div className="relative rounded-[1.5rem] overflow-hidden bg-primary-deep/80 border-2 border-accent/65 shadow-elegant backdrop-blur-md transition-smooth hover:-translate-y-1">
        {/* Balanced Responsive Portrait */}
        <div className="relative aspect-[4/4.2] sm:aspect-[4/5] w-full overflow-hidden bg-gradient-primary">
          {profile.image_url ? (
            <img
              src={profile.image_url}
              alt={profile.name}
              className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
            />
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-primary p-5 text-center">
              <div className="h-24 w-24 rounded-full bg-accent/20 border-2 border-accent/50 flex items-center justify-center mb-3">
                <User className="h-12 w-12 text-accent" />
              </div>
              <span className="text-xs text-primary-foreground/80 max-w-[210px] leading-relaxed break-words">
                อัปโหลดภาพผู้ใหญ่บ้านได้ที่แผงจัดการบุคลากร
              </span>
            </div>
          )}

          {/* Top-left official ribbon badge (kept clear of festive top ornaments) */}
          <div className="absolute top-4 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-gradient-gold text-gold-foreground px-3 py-1 text-[11px] sm:text-xs font-bold shadow-gold">
            <Award className="h-3.5 w-3.5" />
            <span>ผู้นำหมู่บ้าน</span>
          </div>

          {/* Bottom gradient scrim over lower portrait edge */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-primary-deep via-primary-deep/85 to-transparent pt-14 pb-3.5 px-4 sm:px-5 text-primary-foreground text-center sm:text-left">
            <p className="text-[11px] sm:text-xs font-semibold text-accent tracking-wide">
              {profile.position}
            </p>
            <h2 className="font-display font-bold text-lg sm:text-2xl leading-tight mt-0.5 text-primary-foreground">
              {profile.name}
            </h2>
            {profile.bio && (
              <p className="text-[11px] sm:text-xs text-primary-foreground/85 line-clamp-2 mt-1 leading-relaxed">
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        {/* Direct Action Bar */}
        <div
          className={cn(
            "p-3 sm:p-3.5 bg-primary-deep/95 border-t border-accent/30 grid grid-cols-2 gap-2",
          )}
        >
          <Button
            asChild
            size="sm"
            variant="hero"
            className="rounded-xl h-9 sm:h-10 text-xs sm:text-sm px-2.5"
          >
            <a href={`tel:${phoneRaw}`}>
              <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="truncate">โทรด่วน</span>
            </a>
          </Button>
          <Button
            asChild
            size="sm"
            variant="outlineGold"
            className="rounded-xl h-9 sm:h-10 text-xs sm:text-sm px-2.5 bg-primary-foreground/5"
          >
            <Link to="/about/personnel">
              <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
              <span className="truncate">คณะกรรมการ</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};
