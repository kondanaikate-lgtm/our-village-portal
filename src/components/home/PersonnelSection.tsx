import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Mail, Phone, User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ScrollReveal } from "@/components/shared/ScrollReveal";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { cn } from "@/lib/utils";

interface Person {
  id: string;
  name: string;
  position: string;
  department: string | null;
  phone: string | null;
  email: string | null;
  bio: string | null;
  image_url: string | null;
}

export const PersonnelSection = () => {
  const { settings } = useSiteSettings();
  const [people, setPeople] = useState<Person[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPeople = async () => {
      const { data } = await supabase
        .from("personnel")
        .select("id, name, position, department, phone, email, bio, image_url")
        .eq("is_active", true)
        .order("order_index", { ascending: true })
        .limit(8);

      if (data) setPeople(data as Person[]);
      setLoading(false);
    };
    fetchPeople();
  }, []);

  const active = people[selectedIndex] ?? people[0];

  const photoRadius =
    settings.personnelImageShape === "circle"
      ? "rounded-full"
      : settings.personnelImageShape === "rounded"
        ? "rounded-2xl"
        : "rounded-lg";

  return (
    <section className="py-16 md:py-22 bg-gradient-primary text-primary-foreground relative overflow-hidden ribbon-gold">
      <div
        aria-hidden="true"
        className="absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-accent/12 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -right-24 top-0 h-80 w-80 rounded-full bg-primary-glow/25 blur-3xl pointer-events-none"
      />

      <div className="container relative z-10">
        <ScrollReveal>
          <SectionHeader
            tone="dark"
            title="ผู้นำและคณะกรรมการหมู่บ้าน"
            description="คลิกเลือกดูข้อมูลผู้บริหารและคณะกรรมการที่พร้อมดูแลพี่น้องชาวบ้านแซร์ออ ม.2"
            action={
              <Button
                asChild
                variant="outlineGold"
                className="rounded-xl bg-primary-deep/35"
              >
                <Link to="/about/personnel">
                  <Users className="h-4 w-4" />
                  ดูทำเนียบทั้งหมด
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            }
          />
        </ScrollReveal>

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <Skeleton className="lg:col-span-5 h-96 rounded-3xl bg-primary-foreground/10" />
            <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl bg-primary-foreground/10" />
              ))}
            </div>
          </div>
        ) : people.length === 0 ? (
          <div className="rounded-2xl border border-primary-foreground/20 bg-primary-deep/40 p-10 text-center">
            <User className="h-12 w-12 mx-auto text-accent/70 mb-3" />
            <p className="text-primary-foreground/85">ยังไม่มีข้อมูลบุคลากรในระบบ</p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12 items-start">
            {/* Interactive Active Leader Spotlight Card */}
            {active && (
              <ScrollReveal className="lg:col-span-5">
                <div
                  key={active.id}
                  className="rounded-3xl bg-primary-deep/65 border-2 border-accent/55 p-6 sm:p-7 shadow-elegant backdrop-blur-md animate-fade-in-up"
                >
                  <div className="flex flex-col sm:flex-row lg:flex-col items-center sm:items-start lg:items-center gap-5 text-center sm:text-left lg:text-center">
                    <div
                      className={cn(
                        "relative w-44 sm:w-48 aspect-square overflow-hidden bg-gradient-primary ring-4 ring-accent/70 shadow-gold shrink-0",
                        photoRadius,
                      )}
                    >
                      {active.image_url ? (
                        <img
                          src={active.image_url}
                          alt={active.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <User className="h-20 w-20 text-accent/60" />
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5 min-w-0 w-full">
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-accent-foreground text-xs font-bold">
                        <Award className="h-3.5 w-3.5" />
                        <span>{selectedIndex === 0 ? "ผู้นำหมู่บ้าน" : active.department || "คณะกรรมการหมู่บ้าน"}</span>
                      </div>

                      <h3 className="font-display font-bold text-2xl sm:text-3xl text-primary-foreground leading-tight">
                        {active.name}
                      </h3>
                      <p className="text-base font-medium text-accent">
                        {active.position}
                      </p>
                      {active.bio && (
                        <p className="text-sm text-primary-foreground/85 leading-relaxed pt-1">
                          {active.bio}
                        </p>
                      )}

                      <div className="flex flex-wrap justify-center sm:justify-start lg:justify-center gap-2.5 pt-3">
                        {active.phone && (
                          <Button asChild size="sm" variant="hero" className="rounded-xl">
                            <a href={`tel:${active.phone.replace(/[^0-9+]/g, "")}`}>
                              <Phone className="h-4 w-4" />
                              <span className="tabular-nums">{active.phone}</span>
                            </a>
                          </Button>
                        )}
                        {active.email && (
                          <Button
                            asChild
                            size="sm"
                            variant="outlineGold"
                            className="rounded-xl bg-primary-deep/40"
                          >
                            <a href={`mailto:${active.email}`}>
                              <Mail className="h-4 w-4" />
                              อีเมล
                            </a>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            )}

            {/* Interactive Clickable Team Roster */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                {people.map((p, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => setSelectedIndex(idx)}
                      aria-pressed={isSelected}
                      className={cn(
                        "group rounded-2xl p-3.5 text-center transition-smooth border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                        isSelected
                          ? "bg-card text-card-foreground border-accent shadow-gold -translate-y-1"
                          : "bg-primary-deep/45 text-primary-foreground border-primary-foreground/15 hover:bg-primary-deep/75 hover:border-accent/50",
                      )}
                    >
                      <div
                        className={cn(
                          "mx-auto w-20 h-20 sm:w-24 sm:h-24 overflow-hidden mb-3 ring-2 transition-smooth",
                          photoRadius,
                          isSelected
                            ? "ring-accent scale-105"
                            : "ring-primary-foreground/25 group-hover:ring-accent/60",
                        )}
                      >
                        {p.image_url ? (
                          <img
                            src={p.image_url}
                            alt={p.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center bg-primary/40">
                            <User className="h-9 w-9 text-accent/70" />
                          </div>
                        )}
                      </div>
                      <div
                        className={cn(
                          "font-display font-bold text-sm leading-tight line-clamp-2",
                          isSelected ? "text-foreground" : "text-primary-foreground",
                        )}
                      >
                        {p.name}
                      </div>
                      <div
                        className={cn(
                          "text-xs mt-1 line-clamp-1",
                          isSelected ? "text-primary font-medium" : "text-accent/90",
                        )}
                      >
                        {p.position}
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-primary-foreground/75 mt-4 text-center lg:text-left">
                แตะหรือคลิกที่รูปแต่ละท่านเพื่อดูข้อมูลและเบอร์ติดต่อแบบเต็ม
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
