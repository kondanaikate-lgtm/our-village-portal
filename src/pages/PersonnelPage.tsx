import { useEffect, useMemo, useState } from "react";
import {
  Award,
  GitFork,
  LayoutGrid,
  List,
  Mail,
  Phone,
  Search,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useSiteSettings, type PersonnelLayoutMode } from "@/hooks/use-site-settings";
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
  order_index: number;
}

interface Department {
  id: string;
  name: string;
  order_index: number;
}

const UNCATEGORIZED = "__uncategorized__";

const VIEW_MODES: { id: PersonnelLayoutMode; label: string; icon: typeof GitFork }[] = [
  { id: "hierarchy", label: "ผังผู้นำเด่น", icon: GitFork },
  { id: "cards", label: "การ์ดภาพใหญ่", icon: LayoutGrid },
  { id: "directory", label: "รายชื่อกระชับ", icon: List },
  { id: "spotlight", label: "สลับดูทีละคน", icon: Sparkles },
];

const PersonnelPage = () => {
  const { settings, loading: settingsLoading } = useSiteSettings();
  const [people, setPeople] = useState<Person[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState<string>("all");
  const [viewMode, setViewMode] = useState<PersonnelLayoutMode>(settings.personnelLayout);
  const [viewTouched, setViewTouched] = useState(false);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  // Sync default layout from admin settings until visitor explicitly switches
  useEffect(() => {
    if (!settingsLoading && !viewTouched) {
      setViewMode(settings.personnelLayout);
    }
  }, [settings.personnelLayout, settingsLoading, viewTouched]);

  useEffect(() => {
    document.title = "ทำเนียบบุคลากร | หมู่บ้านแซร์ออ ม.2";
    const load = async () => {
      try {
        const [{ data }, deptRes] = await Promise.all([
          supabase
            .from("personnel")
            .select("id,name,position,department,phone,email,bio,image_url,order_index")
            .eq("is_active", true)
            .order("order_index", { ascending: true }),
          (supabase as any)
            .from("personnel_departments")
            .select("id,name,order_index")
            .order("order_index", { ascending: true }),
        ]);
        setPeople((data ?? []) as Person[]);
        setDepartments((deptRes?.data ?? []) as Department[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const deptChips = useMemo(() => {
    const ordered = departments.map((d) => d.name);
    const extras: string[] = [];
    people.forEach((p) => {
      if (p.department && !ordered.includes(p.department) && !extras.includes(p.department)) {
        extras.push(p.department);
      }
    });
    return [...ordered, ...extras];
  }, [departments, people]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return people.filter((p) => {
      if (dept !== "all" && p.department !== dept) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.position.toLowerCase().includes(q) ||
        (p.department ?? "").toLowerCase().includes(q)
      );
    });
  }, [people, search, dept]);

  useEffect(() => {
    if (spotlightIndex >= filtered.length) {
      setSpotlightIndex(0);
    }
  }, [filtered.length, spotlightIndex]);

  const groupItems = (list: Person[]) => {
    const orderMap = new Map<string, number>();
    departments.forEach((d) => orderMap.set(d.name, d.order_index));
    const buckets = new Map<string, Person[]>();
    list.forEach((p) => {
      const key = p.department && p.department.trim() ? p.department : UNCATEGORIZED;
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key)!.push(p);
    });
    const sortedKeys = Array.from(buckets.keys()).sort((a, b) => {
      if (a === UNCATEGORIZED) return 1;
      if (b === UNCATEGORIZED) return -1;
      const oa = orderMap.has(a) ? orderMap.get(a)! : Number.MAX_SAFE_INTEGER;
      const ob = orderMap.has(b) ? orderMap.get(b)! : Number.MAX_SAFE_INTEGER;
      if (oa !== ob) return oa - ob;
      return a.localeCompare(b, "th");
    });
    return sortedKeys.map((k) => ({
      key: k,
      label: k === UNCATEGORIZED ? "คณะกรรมการและเจ้าหน้าที่" : k,
      items: buckets.get(k)!,
    }));
  };

  const grouped = useMemo(() => groupItems(filtered), [filtered, departments]);

  const headman = dept === "all" && search.trim() === "" ? filtered[0] ?? null : null;
  const hierarchyRest = useMemo(
    () => (headman ? groupItems(filtered.slice(1)) : grouped),
    [headman, filtered, grouped, departments],
  );

  const shape = settings.personnelImageShape;
  const shapeRadius =
    shape === "circle" ? "rounded-full" : shape === "rounded" ? "rounded-2xl" : "rounded-lg";

  const activeSpotlight = filtered[spotlightIndex] ?? filtered[0] ?? null;

  return (
    <SiteLayout>
      <section className="bg-gradient-primary text-primary-foreground py-12 md:py-16 ribbon-gold">
        <div className="container">
          <h1 className="font-display font-bold text-3xl md:text-4xl">ทำเนียบบุคลากร</h1>
          <p className="text-primary-foreground/85 text-sm md:text-base mt-2 max-w-2xl">
            ผู้ใหญ่บ้าน คณะกรรมการหมู่บ้าน และบุคลากรที่ดูแลความเป็นอยู่ของพี่น้องชาวบ้านแซร์ออ หมู่ที่ 2
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-background">
        <div className="container">
          {/* Controls bar: Search + View Mode Switcher + Department Filters */}
          <div className="flex flex-col gap-4 mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="relative flex-1 max-w-xl">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ค้นหาชื่อ ตำแหน่ง หรือฝ่าย..."
                  className="pl-10 h-11 rounded-xl"
                />
              </div>

              {/* Layout View Switcher */}
              <div
                className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-card p-1 shadow-sm w-fit"
                role="group"
                aria-label="รูปแบบการแสดงผลทำเนียบ"
              >
                {VIEW_MODES.map((m) => {
                  const Icon = m.icon;
                  const active = viewMode === m.id;
                  return (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => {
                        setViewMode(m.id);
                        setViewTouched(true);
                      }}
                      aria-pressed={active}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-base",
                        active
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {deptChips.length > 0 && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setDept("all")}
                  className={cn(
                    "px-4 py-1.5 text-sm font-medium rounded-full border transition-base",
                    dept === "all"
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card border-border text-foreground hover:border-primary/60",
                  )}
                >
                  ทั้งหมด ({people.length})
                </button>
                {deptChips.map((d) => (
                  <button
                    type="button"
                    key={d}
                    onClick={() => setDept(d)}
                    className={cn(
                      "px-4 py-1.5 text-sm font-medium rounded-full border transition-base",
                      dept === d
                        ? "bg-primary text-primary-foreground border-primary shadow-sm"
                        : "bg-card border-border text-foreground hover:border-primary/60",
                    )}
                  >
                    {d}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-12 text-center border-dashed rounded-2xl">
              <User className="h-10 w-10 mx-auto text-muted-foreground mb-3" />
              <p className="text-sm text-muted-foreground">ไม่พบข้อมูลบุคลากรที่ตรงกับเงื่อนไข</p>
            </Card>
          ) : viewMode === "spotlight" && activeSpotlight ? (
            /* MODE 4: Interactive Spotlight */
            <div className="rounded-3xl bg-gradient-primary text-primary-foreground p-6 sm:p-8 shadow-elegant grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-5">
                <div
                  key={activeSpotlight.id}
                  className="rounded-2xl bg-primary-deep/65 border-2 border-accent/55 p-6 text-center space-y-4 animate-fade-in-up"
                >
                  <div
                    className={cn(
                      "mx-auto w-48 sm:w-56 aspect-square overflow-hidden bg-gradient-primary ring-4 ring-accent/70 shadow-gold",
                      shapeRadius,
                    )}
                  >
                    {activeSpotlight.image_url ? (
                      <img
                        src={activeSpotlight.image_url}
                        alt={activeSpotlight.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <User className="h-20 w-20 text-accent/60" />
                      </div>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <Badge className="bg-accent text-accent-foreground border-0 font-semibold">
                      <Award className="h-3.5 w-3.5 mr-1" />
                      {activeSpotlight.department || "ผู้นำและคณะกรรมการ"}
                    </Badge>
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-primary-foreground">
                      {activeSpotlight.name}
                    </h2>
                    <p className="text-base font-medium text-accent">{activeSpotlight.position}</p>
                    {activeSpotlight.bio && (
                      <p className="text-sm text-primary-foreground/85 leading-relaxed pt-1">
                        {activeSpotlight.bio}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap justify-center gap-2.5 pt-2">
                    {activeSpotlight.phone && (
                      <Button asChild size="sm" variant="hero" className="rounded-xl">
                        <a href={`tel:${activeSpotlight.phone.replace(/[^0-9+]/g, "")}`}>
                          <Phone className="h-4 w-4" />
                          <span className="tabular-nums">{activeSpotlight.phone}</span>
                        </a>
                      </Button>
                    )}
                    {activeSpotlight.email && (
                      <Button asChild size="sm" variant="outlineGold" className="rounded-xl">
                        <a href={`mailto:${activeSpotlight.email}`}>
                          <Mail className="h-4 w-4" />
                          อีเมล
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                {filtered.map((p, idx) => {
                  const selected = idx === spotlightIndex;
                  return (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => setSpotlightIndex(idx)}
                      className={cn(
                        "rounded-2xl p-4 text-center transition-smooth border",
                        selected
                          ? "bg-card text-card-foreground border-accent shadow-gold -translate-y-1"
                          : "bg-primary-deep/45 text-primary-foreground border-primary-foreground/15 hover:bg-primary-deep/75 hover:border-accent/50",
                      )}
                    >
                      <div
                        className={cn(
                          "mx-auto w-20 h-20 overflow-hidden mb-2.5 ring-2",
                          shapeRadius,
                          selected ? "ring-accent" : "ring-primary-foreground/25",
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
                            <User className="h-8 w-8 text-accent/70" />
                          </div>
                        )}
                      </div>
                      <div className="font-display font-bold text-sm line-clamp-2">{p.name}</div>
                      <div
                        className={cn(
                          "text-xs mt-1 line-clamp-1",
                          selected ? "text-primary font-medium" : "text-accent/90",
                        )}
                      >
                        {p.position}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : viewMode === "directory" ? (
            /* MODE 3: Compact Directory List */
            <div className="space-y-8">
              {grouped.map((g) => (
                <section key={g.key} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Users className="h-4 w-4" />
                    </span>
                    <h2 className="font-display font-bold text-xl text-foreground">{g.label}</h2>
                    <Badge variant="secondary">{g.items.length} คน</Badge>
                    <span className="flex-1 h-px bg-border" />
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {g.items.map((p) => (
                      <Card
                        key={p.id}
                        className="p-4 rounded-2xl border-border/80 hover:shadow-md hover:border-primary/40 transition-smooth flex items-center gap-4"
                      >
                        <div
                          className={cn(
                            "h-16 w-16 sm:h-20 sm:w-20 shrink-0 overflow-hidden bg-gradient-primary ring-2 ring-accent/40",
                            shapeRadius,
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
                            <div className="h-full w-full flex items-center justify-center">
                              <User className="h-8 w-8 text-accent/60" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display font-bold text-base text-foreground truncate">
                            {p.name}
                          </h3>
                          <p className="text-sm text-primary font-medium truncate">{p.position}</p>
                          {p.bio && (
                            <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                              {p.bio}
                            </p>
                          )}
                        </div>
                        {p.phone && (
                          <Button
                            asChild
                            size="sm"
                            variant="secondary"
                            className="rounded-xl shrink-0"
                          >
                            <a href={`tel:${p.phone.replace(/[^0-9+]/g, "")}`}>
                              <Phone className="h-4 w-4 text-primary" />
                              <span className="hidden sm:inline tabular-nums">{p.phone}</span>
                            </a>
                          </Button>
                        )}
                      </Card>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : viewMode === "hierarchy" ? (
            /* MODE 1: Hierarchy / Headman Featured Top + Team Below */
            <div className="space-y-12">
              {headman && (
                <div className="relative">
                  <Card className="max-w-3xl mx-auto overflow-hidden rounded-3xl border-2 border-accent/65 bg-gradient-primary text-primary-foreground shadow-elegant p-6 sm:p-8">
                    <div className="grid gap-6 sm:grid-cols-[200px_1fr] items-center">
                      <div
                        className={cn(
                          "mx-auto w-44 sm:w-48 aspect-[4/5] overflow-hidden ring-4 ring-accent/80 shadow-gold bg-primary-deep",
                          shape === "circle" ? "rounded-full aspect-square" : "rounded-2xl",
                        )}
                      >
                        {headman.image_url ? (
                          <img
                            src={headman.image_url}
                            alt={headman.name}
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center">
                            <User className="h-20 w-20 text-accent/60" />
                          </div>
                        )}
                      </div>
                      <div className="space-y-3 text-center sm:text-left">
                        <Badge className="bg-accent text-accent-foreground border-0 font-bold">
                          <Award className="h-3.5 w-3.5 mr-1" /> ผู้นำหมู่บ้าน
                        </Badge>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl leading-tight">
                          {headman.name}
                        </h2>
                        <p className="text-base font-medium text-accent">{headman.position}</p>
                        {headman.bio && (
                          <p className="text-sm text-primary-foreground/85 leading-relaxed">
                            {headman.bio}
                          </p>
                        )}
                        <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 pt-2">
                          {headman.phone && (
                            <Button asChild size="sm" variant="hero" className="rounded-xl">
                              <a href={`tel:${headman.phone.replace(/[^0-9+]/g, "")}`}>
                                <Phone className="h-4 w-4" />
                                <span className="tabular-nums">{headman.phone}</span>
                              </a>
                            </Button>
                          )}
                          {headman.email && (
                            <Button asChild size="sm" variant="outlineGold" className="rounded-xl">
                              <a href={`mailto:${headman.email}`}>
                                <Mail className="h-4 w-4" />
                                {headman.email}
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>

                  {hierarchyRest.length > 0 && (
                    <div
                      aria-hidden="true"
                      className="hidden sm:block mx-auto w-0.5 h-10 bg-gradient-to-b from-accent to-border"
                    />
                  )}
                </div>
              )}

              {hierarchyRest.map((g) => (
                <section key={g.key} className="space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Users className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-xl md:text-2xl text-foreground leading-tight">
                        {g.label}
                      </h2>
                      <p className="text-xs text-muted-foreground">{g.items.length} คน</p>
                    </div>
                    <span className="flex-1 h-px bg-border ml-2" />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {g.items.map((p) => (
                      <Card
                        key={p.id}
                        className="p-5 rounded-2xl border-border/80 hover:shadow-elegant hover:-translate-y-1 transition-smooth text-center flex flex-col items-center group"
                      >
                        <div
                          className={cn(
                            "w-32 h-32 sm:w-36 sm:h-36 overflow-hidden bg-gradient-primary ring-4 ring-secondary shadow-md mb-4",
                            shapeRadius,
                          )}
                        >
                          {p.image_url ? (
                            <img
                              src={p.image_url}
                              alt={p.name}
                              loading="lazy"
                              className="h-full w-full object-cover object-top group-hover:scale-105 transition-smooth"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <User className="h-12 w-12 text-accent/60" />
                            </div>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-foreground leading-tight">
                          {p.name}
                        </h3>
                        <p className="text-sm text-primary font-medium mt-1">{p.position}</p>
                        {p.bio && (
                          <p className="text-xs text-muted-foreground line-clamp-2 mt-2 flex-1">
                            {p.bio}
                          </p>
                        )}
                        {p.phone && (
                          <Button
                            asChild
                            size="sm"
                            variant="secondary"
                            className="mt-4 rounded-xl w-full"
                          >
                            <a href={`tel:${p.phone.replace(/[^0-9+]/g, "")}`}>
                              <Phone className="h-3.5 w-3.5 text-primary" />
                              <span className="tabular-nums">{p.phone}</span>
                            </a>
                          </Button>
                        )}
                      </Card>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            /* MODE 2: Big Portrait Cards */
            <div className="space-y-12">
              {grouped.map((g, gi) => (
                <section key={g.key}>
                  <div className="flex items-center gap-3 mb-5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-secondary text-primary">
                      <Users className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="font-display font-bold text-xl md:text-2xl text-foreground leading-tight">
                        {g.label}
                      </h2>
                      <p className="text-xs text-muted-foreground">{g.items.length} คน</p>
                    </div>
                    <span className="flex-1 h-px bg-border ml-2" />
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {g.items.map((p, i) => (
                      <Card
                        key={p.id}
                        className="overflow-hidden rounded-2xl border-border/80 hover:shadow-elegant hover:-translate-y-1 transition-smooth group flex flex-col"
                      >
                        <div className="relative aspect-[4/4] bg-gradient-primary overflow-hidden">
                          {p.image_url ? (
                            <img
                              src={p.image_url}
                              alt={p.name}
                              loading="lazy"
                              className="h-full w-full object-cover object-top group-hover:scale-105 transition-smooth"
                            />
                          ) : (
                            <div className="h-full w-full flex items-center justify-center">
                              <User className="h-20 w-20 text-accent/55" />
                            </div>
                          )}
                          {dept === "all" && search === "" && gi === 0 && i === 0 && (
                            <div className="absolute top-3 left-3 bg-gradient-gold px-3 py-1 rounded-full text-xs font-bold text-accent-foreground shadow-md">
                              ผู้ใหญ่บ้าน
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex-1 flex flex-col">
                          <h3 className="font-display font-bold text-lg text-foreground leading-tight mb-1">
                            {p.name}
                          </h3>
                          <p className="text-sm text-primary font-medium mb-2">{p.position}</p>
                          {p.bio && (
                            <p className="text-xs sm:text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
                              {p.bio}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-2 pt-3 mt-auto border-t border-border">
                            {p.phone && (
                              <Button asChild size="sm" variant="royal" className="rounded-xl flex-1">
                                <a href={`tel:${p.phone.replace(/[^0-9+]/g, "")}`}>
                                  <Phone className="h-3.5 w-3.5" />
                                  <span className="tabular-nums">{p.phone}</span>
                                </a>
                              </Button>
                            )}
                            {p.email && (
                              <Button asChild size="sm" variant="outline" className="rounded-xl">
                                <a href={`mailto:${p.email}`}>
                                  <Mail className="h-3.5 w-3.5" /> อีเมล
                                </a>
                              </Button>
                            )}
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </div>
      </section>
    </SiteLayout>
  );
};

export default PersonnelPage;
