import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  CalendarClock,
  Check,
  Eye,
  Frame,
  Loader2,
  MapPin,
  Megaphone,
  Menu as MenuIcon,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { VillageMapCard } from "@/components/shared/VillageMapCard";
import { HeroFestivalLayer } from "@/components/layout/FestivalDecor";
import { FestiveLeaderFrame } from "@/components/home/FestiveLeaderFrame";
import heroImage from "@/assets/hero-village.jpg";
import {
  DEFAULT_THEME_CONFIG,
  EFFECT_STYLE_LIST,
  FESTIVAL_THEME_LIST,
  FESTIVAL_THEMES,
  type EffectIntensity,
  type EffectPlacement,
  type EffectStyleChoice,
  type FestivalThemeId,
  type ThemeConfig,
  type TickerSpeed,
  type TickerTone,
} from "@/config/themes";
import { DEFAULT_MAP_CONFIG, extractCoordinates, type MapConfig } from "@/config/map";
import {
  getFestivalScheduleForYear,
  resolveAutoFestivalTheme,
} from "@/lib/festivalCalendar";
import {
  DEFAULT_EDITABLE_MENU,
  PORTAL_CONFIG_KEYS,
  saveVillageConfigRow,
  type EditableNavItem,
} from "@/hooks/use-portal-config";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const formatThaiShortDate = (date: Date) =>
  date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const LEAD_DAY_PRESETS = [3, 5, 7, 10, 14] as const;

export const ThemeSettingsTab = () => {
  const { user } = useAuth();
  const { savedThemeConfig, setPreviewTheme, reloadConfig } = useThemeConfig();
  const [draft, setDraft] = useState<ThemeConfig>(savedThemeConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(savedThemeConfig);
  }, [savedThemeConfig]);

  // Clear live preview when leaving tab
  useEffect(() => {
    return () => setPreviewTheme(null);
  }, [setPreviewTheme]);

  const applyDraft = (patch: Partial<ThemeConfig>) => {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      setPreviewTheme(next);
      return next;
    });
  };

  const selectPreset = (preset: FestivalThemeId) => {
    const def = FESTIVAL_THEMES[preset];
    applyDraft({
      preset,
      greetingText: def.defaultGreeting,
      showGreetingRibbon: Boolean(def.defaultGreeting),
      showFestiveEffect: def.defaultEffect !== "none",
      effectStyle: "auto",
    });
  };

  const handleSave = async () => {
    setSaving(true);
    const { error } = await saveVillageConfigRow(
      PORTAL_CONFIG_KEYS.theme,
      "ตั้งค่าธีมและเทศกาลเว็บไซต์",
      draft,
      user?.id,
    );
    setSaving(false);
    if (error) return toast.error("บันทึกธีมไม่สำเร็จ: " + error.message);
    setPreviewTheme(null);
    await reloadConfig();
    toast.success("บันทึกธีมและปฏิทินเทศกาลเรียบร้อยแล้ว");
  };

  const today = useMemo(() => new Date(), []);
  const draftAuto = useMemo(
    () => resolveAutoFestivalTheme(today, draft.autoFestivalLeadDays),
    [today, draft.autoFestivalLeadDays],
  );
  const annualFestivals = useMemo(
    () =>
      getFestivalScheduleForYear(today.getFullYear()).filter(
        (item) => !item.id.startsWith("new-year-early-"),
      ),
    [today],
  );

  // Effective config displayed in the Hero Live Preview (reflects auto-festival if currently active)
  const previewEffectiveConfig: ThemeConfig =
    draft.autoFestivalEnabled && draftAuto.active
      ? {
          ...draft,
          preset: draftAuto.active.preset,
          showFestiveEffect: true,
          effectStyle: "auto",
          showFestiveFrame: true,
          showGreetingRibbon: true,
          greetingText: draftAuto.active.greeting,
        }
      : draft;

  const baseDef = FESTIVAL_THEMES[draft.preset];
  const effectiveDef = FESTIVAL_THEMES[previewEffectiveConfig.preset] ?? baseDef;

  return (
    <div className="space-y-5">
      {/* Auto-Festival Calendar Scheduler Card */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-primary" />
              เปลี่ยนธีมอัตโนมัติตามเทศกาลที่กำลังมาถึง
            </h3>
            <p className="text-sm text-muted-foreground">
              ระบบนับจากวัน เดือน ปี ปัจจุบัน และเปลี่ยนธีม กรอบรูป เอฟเฟกต์ พร้อมคำอวยพรให้อัตโนมัติล่วงหน้าก่อนถึงเทศกาล แล้วกลับเป็นธีมหลักเมื่อจบเทศกาล
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2.5 cursor-pointer rounded-full border border-border bg-secondary/40 px-3.5 py-1.5">
              <span className="text-xs font-semibold">
                {draft.autoFestivalEnabled ? "เปิดใช้งานอัตโนมัติ" : "ปิด (เลือกธีมเอง)"}
              </span>
              <Switch
                checked={draft.autoFestivalEnabled}
                onCheckedChange={(v) => applyDraft({ autoFestivalEnabled: v })}
              />
            </label>
            <Button type="button" size="sm" variant="royal" onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              บันทึก
            </Button>
          </div>
        </div>

        {/* Lead Days Control + Live Date Status */}
        <div className="grid gap-4 md:grid-cols-2 border-t border-border pt-4">
          <div className="space-y-3 rounded-xl border border-border p-4 bg-secondary/25">
            <div className="flex items-center justify-between text-sm">
              <Label>เริ่มเปลี่ยนธีมล่วงหน้าก่อนถึงเทศกาล</Label>
              <span className="font-display font-bold text-primary tabular-nums">
                {draft.autoFestivalLeadDays === 0
                  ? "ตรงวันเทศกาลพอดี"
                  : `${draft.autoFestivalLeadDays} วัน`}
              </span>
            </div>
            <Slider
              min={0}
              max={14}
              step={1}
              value={[draft.autoFestivalLeadDays]}
              onValueChange={([v]) => applyDraft({ autoFestivalLeadDays: v })}
            />
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {LEAD_DAY_PRESETS.map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => applyDraft({ autoFestivalLeadDays: days })}
                  className={cn(
                    "px-2.5 py-1 rounded-full text-xs font-medium border transition-colors",
                    draft.autoFestivalLeadDays === days
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:border-primary/50 hover:text-foreground",
                  )}
                >
                  ล่วงหน้า {days} วัน{days === 5 ? " (แนะนำ)" : ""}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border p-4 bg-secondary/25 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>วันที่ปัจจุบันตามระบบ</span>
              <span className="font-semibold text-foreground">{formatThaiShortDate(today)}</span>
            </div>

            {draftAuto.active ? (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={draft.autoFestivalEnabled ? "default" : "secondary"}>
                    {draft.autoFestivalEnabled
                      ? "กำลังใช้ธีมเทศกาลอัตโนมัติ"
                      : "ตรงช่วงเทศกาล (ยังไม่ได้เปิดสวิตช์)"}
                  </Badge>
                  <span className="text-xs font-semibold text-primary">
                    {FESTIVAL_THEMES[draftAuto.active.preset].name}
                  </span>
                </div>
                <p className="text-sm font-display font-bold text-foreground">
                  {draftAuto.active.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {draftAuto.active.daysUntilStart > 0
                    ? `อีก ${draftAuto.active.daysUntilStart} วันถึงวันจริง (${formatThaiShortDate(draftAuto.active.startDate)}) · แสดงถึง ${formatThaiShortDate(draftAuto.active.endDate)}`
                    : `อยู่ในช่วงเทศกาลถึงวันที่ ${formatThaiShortDate(draftAuto.active.endDate)}`}
                </p>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="outline">
                    {draft.autoFestivalEnabled
                      ? `วันปกติ — ใช้ธีมหลัก (${baseDef.name})`
                      : "ปิดระบบอัตโนมัติ"}
                  </Badge>
                </div>
                <p className="text-sm font-display font-bold text-foreground">
                  เทศกาลถัดไป: {draftAuto.upcoming.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  วันเทศกาล {formatThaiShortDate(draftAuto.upcoming.startDate)} (อีก{" "}
                  {draftAuto.upcoming.daysUntilStart} วัน) · ระบบจะเปลี่ยนเป็นธีม{" "}
                  <span className="font-semibold text-foreground">
                    {FESTIVAL_THEMES[draftAuto.upcoming.preset].name}
                  </span>{" "}
                  อัตโนมัติวันที่ {formatThaiShortDate(draftAuto.upcoming.activatesOn)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Annual Festival Schedule Overview */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">
            ปฏิทินเทศกาลอัตโนมัติประจำปี พ.ศ. {today.getFullYear() + 543} (รวมวันลอยกระทงตามปฏิทินจันทรคติจริง)
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {annualFestivals.map((item) => {
              const themeDef = FESTIVAL_THEMES[item.preset];
              const isCurrent = draftAuto.active?.id === item.id;
              const isNext = !draftAuto.active && draftAuto.upcoming.id === item.id;
              const sameDay =
                item.startDate.getDate() === item.endDate.getDate() &&
                item.startDate.getMonth() === item.endDate.getMonth();
              const dateRange = sameDay
                ? formatThaiShortDate(item.startDate)
                : `${formatThaiShortDate(item.startDate)} – ${formatThaiShortDate(item.endDate)}`;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs",
                    isCurrent
                      ? "border-primary bg-primary/10"
                      : isNext
                        ? "border-accent/70 bg-accent/10"
                        : "border-border/80 bg-card",
                  )}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full shrink-0 border border-black/15"
                    style={{ backgroundColor: themeDef.swatches.primary }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-foreground truncate">{item.name}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {dateRange} · {themeDef.name}
                    </div>
                  </div>
                  {isCurrent && (
                    <Badge variant="default" className="text-[10px] px-1.5 py-0 shrink-0">
                      กำลังแสดง
                    </Badge>
                  )}
                  {isNext && (
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                      ถัดไป
                    </Badge>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      <Card className="p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <Palette className="h-5 w-5 text-primary" />
              เลือกธีมสีหลักและเทศกาลของเว็บไซต์
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              {draft.autoFestivalEnabled
                ? "ธีมที่เลือกด้านล่างจะใช้เป็นธีมหลักในวันปกติ และระบบจะสลับเป็นธีมเทศกาลให้อัตโนมัติเมื่อถึงกำหนด"
                : "คลิกเลือกธีมเพื่อดูสีจริงทันทีทั้งหน้าจอ แล้วกด \"บันทึกธีมและประกาศวิ่ง\" เพื่อใช้งานกับผู้เยี่ยมชมทุกคน"}
            </p>
          </div>
          <Badge variant="secondary" className="gap-1.5">
            <Eye className="h-3.5 w-3.5" /> กำลังพรีวิว: {effectiveDef.name}
          </Badge>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {FESTIVAL_THEME_LIST.map((theme) => {
            const selected = draft.preset === theme.id;
            return (
              <button
                type="button"
                key={theme.id}
                onClick={() => selectPreset(theme.id)}
                className={cn(
                  "text-left rounded-2xl border-2 p-4 transition-smooth hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  selected
                    ? "border-primary bg-secondary/70 shadow-md"
                    : "border-border bg-card hover:border-primary/45",
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-6 w-6 rounded-full border border-black/10 shadow-sm"
                      style={{ backgroundColor: theme.swatches.primary }}
                    />
                    <span
                      className="h-6 w-6 rounded-full border border-black/10 shadow-sm"
                      style={{ backgroundColor: theme.swatches.accent }}
                    />
                    <span
                      className="h-6 w-6 rounded-full border border-black/15 shadow-sm"
                      style={{ backgroundColor: theme.swatches.surface }}
                    />
                  </div>
                  {selected && (
                    <span className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
                <div className="font-display font-bold text-sm text-foreground">
                  {theme.name}
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed line-clamp-2">
                  {theme.subtitle}
                </p>
                <div className="text-[11px] font-medium text-primary mt-2">
                  {theme.frameName}
                </div>
                <div className="text-[11px] text-muted-foreground mt-0.5">
                  {theme.seasonHint}
                </div>
              </button>
            );
          })}
        </div>

        {/* Hero Background Tint + Opacity + Grand Effect Controls */}
        <div className="border-t border-border pt-5 space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Hero Background Tint & Opacity */}
            <div className="space-y-4 rounded-xl border border-border p-4 bg-secondary/30">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="font-medium text-sm">ให้สีพื้นหลัง Hero เปลี่ยนตามธีม</div>
                  <div className="text-xs text-muted-foreground">
                    เปิด = ย้อมสีพื้นหลังตามธีมที่เลือก · ปิด = คงสีภาพถ่ายจริง (ฟิล์มดำโปร่ง)
                  </div>
                </div>
                <Switch
                  checked={draft.heroTintFollowTheme}
                  onCheckedChange={(v) => applyDraft({ heroTintFollowTheme: v })}
                />
              </label>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-sm">
                  <Label>ความเข้มสีพื้นหลัง Hero</Label>
                  <span className="font-display font-bold text-primary tabular-nums">
                    {draft.heroOverlayOpacity}%
                  </span>
                </div>
                <Slider
                  min={0}
                  max={95}
                  step={5}
                  value={[draft.heroOverlayOpacity]}
                  onValueChange={([v]) => applyDraft({ heroOverlayOpacity: v })}
                />
                <div className="flex justify-between text-[11px] text-muted-foreground">
                  <span>0% (ใสเห็นรูปเต็ม)</span>
                  <span>50% (จางกำลังดี)</span>
                  <span>95% (เข้มชัด)</span>
                </div>
              </div>
            </div>

            {/* Grand Festival Effects & Frame Controls */}
            <div className="space-y-4 rounded-xl border border-border p-4 bg-secondary/30">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="font-medium text-sm flex items-center gap-1.5">
                    <Frame className="h-4 w-4 text-primary" />
                    แสดงกรอบลวดลายเทศกาลรอบรูปผู้ใหญ่บ้าน
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    กรอบปัจจุบัน: {effectiveDef.frameName}
                  </div>
                </div>
                <Switch
                  checked={draft.showFestiveFrame}
                  onCheckedChange={(v) => applyDraft({ showFestiveFrame: v })}
                />
              </label>

              <label className="flex items-center justify-between gap-3 cursor-pointer pt-2 border-t border-border/60">
                <div>
                  <div className="font-medium text-sm flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-accent" />
                    เปิดเอฟเฟกต์เทศกาล
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    เลือกได้ 12+ รูปแบบ ทั้งหิมะ, พลุ, สายรุ้ง, โคมลอย, หยดน้ำ ฯลฯ
                  </div>
                </div>
                <Switch
                  checked={draft.showFestiveEffect}
                  onCheckedChange={(v) => applyDraft({ showFestiveEffect: v })}
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="space-y-1.5 sm:col-span-3">
                  <Label className="text-xs">ชนิดเอฟเฟกต์ ({EFFECT_STYLE_LIST.length} ตัวเลือก)</Label>
                  <Select
                    value={draft.effectStyle}
                    disabled={!draft.showFestiveEffect}
                    onValueChange={(v) => applyDraft({ effectStyle: v as EffectStyleChoice })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {EFFECT_STYLE_LIST.map((ef) => (
                        <SelectItem key={ef.id} value={ef.id}>
                          {ef.label} — {ef.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-1">
                  <Label className="text-xs">ความอลังการ</Label>
                  <Select
                    value={draft.effectIntensity}
                    disabled={!draft.showFestiveEffect}
                    onValueChange={(v) => applyDraft({ effectIntensity: v as EffectIntensity })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="subtle">เบา ๆ สุภาพ</SelectItem>
                      <SelectItem value="normal">ปานกลาง</SelectItem>
                      <SelectItem value="grand">จัดเต็ม อลังการ</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label className="text-xs">ตำแหน่งการแสดงเอฟเฟกต์</Label>
                  <Select
                    value={draft.effectPlacement}
                    disabled={!draft.showFestiveEffect}
                    onValueChange={(v) => applyDraft({ effectPlacement: v as EffectPlacement })}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="behind-content">ทั้งเว็บแบบไม่บังข่าวสารและหัวข้อ (แนะนำ)</SelectItem>
                      <SelectItem value="full-overlay">ทั้งเว็บแบบลอยทับหน้าจอจัดเต็ม</SelectItem>
                      <SelectItem value="hero-only">เฉพาะส่วน Hero ด้านบนเท่านั้น</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* Live Hero + Festive Frame Mini-Preview */}
          <div className="space-y-2">
            <Label>ตัวอย่างพื้นหลัง Hero, กรอบเทศกาล และเอฟเฟกต์จริง (Live Preview)</Label>
            <div className="relative min-h-[240px] sm:h-64 rounded-2xl overflow-hidden border border-border shadow-md isolate p-5 sm:px-8 flex items-center justify-between gap-4">
              <img
                src={heroImage}
                alt="ตัวอย่างพื้นหลัง Hero"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div
                className="absolute inset-0 transition-all duration-300"
                style={
                  draft.heroTintFollowTheme
                    ? {
                        backgroundImage: `linear-gradient(125deg, hsl(var(--primary-deep) / ${draft.heroOverlayOpacity / 100}) 0%, hsl(var(--primary) / ${Math.max(0, draft.heroOverlayOpacity - 10) / 100}) 55%, hsl(var(--primary-deep) / ${Math.min(96, draft.heroOverlayOpacity + 4) / 100}) 100%)`,
                      }
                    : {
                        backgroundImage: `linear-gradient(125deg, rgba(14,17,23,${draft.heroOverlayOpacity / 100}) 0%, rgba(20,24,33,${Math.max(0, draft.heroOverlayOpacity - 14) / 100}) 55%, rgba(14,17,23,${Math.min(96, draft.heroOverlayOpacity + 4) / 100}) 100%)`,
                      }
                }
              />
              <HeroFestivalLayer configOverride={previewEffectiveConfig} />
              <div className="relative z-10 text-primary-foreground max-w-md">
                <div className="text-xs font-semibold text-accent mb-1">
                  {effectiveDef.name} · {effectiveDef.frameName}
                </div>
                <div className="font-display font-extrabold text-xl sm:text-3xl leading-tight">
                  หมู่บ้านแซร์ออ หมู่ที่ 2
                </div>
                <p className="text-xs sm:text-sm text-primary-foreground/85 mt-1.5">
                  ความเข้มสีพื้นหลัง {draft.heroOverlayOpacity}% ·{" "}
                  {draft.heroTintFollowTheme ? "ย้อมสีตามธีม" : "คงสีภาพเดิม"}
                </p>
              </div>
              <div className="relative z-10 hidden sm:block w-36 h-44 shrink-0">
                <FestiveLeaderFrame
                  preset={previewEffectiveConfig.preset}
                  enabled={previewEffectiveConfig.showFestiveFrame}
                />
                <div className="w-full h-full rounded-[1.5rem] bg-primary-deep/80 border-2 border-accent/60 flex flex-col items-center justify-center text-primary-foreground text-xs font-medium p-3 text-center">
                  <Sparkles className="h-6 w-6 text-accent mb-1.5" />
                  ตัวอย่างกรอบรูปผู้ใหญ่บ้าน
                </div>
              </div>
            </div>
          </div>

          {/* Scrolling Announcement Ticker Settings */}
          <div className="rounded-xl border border-border p-4 bg-secondary/30 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display font-bold text-base flex items-center gap-2">
                  <Megaphone className="h-4 w-4 text-primary" />
                  แถบข้อความประกาศวิ่งไปเรื่อย ๆ (Announcement Ticker)
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  วิ่งต่อเนื่องใต้แถบเมนูด้านบน และหยุดให้อ่านอัตโนมัติเมื่อเอาเมาส์ชี้หรือแตะ
                </div>
              </div>
              <Switch
                checked={draft.tickerEnabled}
                onCheckedChange={(v) => applyDraft({ tickerEnabled: v })}
              />
            </div>

            {draft.tickerEnabled && (
              <div className="space-y-3 pt-2 border-t border-border/60">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs">ความเร็วข้อความวิ่ง</Label>
                    <Select
                      value={draft.tickerSpeed}
                      onValueChange={(v) => applyDraft({ tickerSpeed: v as TickerSpeed })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="slow">ช้า (อ่านสบายสำหรับผู้สูงอายุ)</SelectItem>
                        <SelectItem value="normal">ปานกลาง (แนะนำ)</SelectItem>
                        <SelectItem value="fast">เร็ว</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">โทนสีแถบประกาศ</Label>
                    <Select
                      value={draft.tickerTone}
                      onValueChange={(v) => applyDraft({ tickerTone: v as TickerTone })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gold">สีทองเด่นสง่า (ค่าเริ่มต้น)</SelectItem>
                        <SelectItem value="urgent">สีแดงประกาศด่วน</SelectItem>
                        <SelectItem value="primary">สีตามธีมหลักของเว็บ</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs">ข้อความประกาศวิ่ง ({draft.tickerMessages.length} ข้อความ)</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={() =>
                        applyDraft({ tickerMessages: [...draft.tickerMessages, ""] })
                      }
                    >
                      <Plus className="h-3.5 w-3.5" /> เพิ่มข้อความ
                    </Button>
                  </div>
                  {draft.tickerMessages.map((msg, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        value={msg}
                        onChange={(e) => {
                          const next = [...draft.tickerMessages];
                          next[idx] = e.target.value;
                          applyDraft({ tickerMessages: next });
                        }}
                        placeholder={`ข้อความประกาศที่ ${idx + 1}...`}
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="shrink-0 text-destructive hover:text-destructive"
                        disabled={draft.tickerMessages.length <= 1}
                        onClick={() =>
                          applyDraft({
                            tickerMessages: draft.tickerMessages.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label="ลบข้อความ"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Festival Ribbon + Save Bar */}
          <div className="grid gap-4 md:grid-cols-[1.2fr_auto] items-end">
            <div className="space-y-3 rounded-xl border border-border p-4 bg-secondary/30">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="font-medium text-sm">แสดงแถบข้อความอวยพรเทศกาลด้านบนสุด</div>
                  <div className="text-xs text-muted-foreground">
                    ข้อความนิ่งเหนือแถบเมนูสำหรับคำอวยพรช่วงเทศกาล
                  </div>
                </div>
                <Switch
                  checked={draft.showGreetingRibbon}
                  onCheckedChange={(v) => applyDraft({ showGreetingRibbon: v })}
                />
              </label>

              <div className="space-y-1.5">
                <Label htmlFor="festival-greeting">ข้อความอวยพรเทศกาล</Label>
                <Input
                  id="festival-greeting"
                  value={draft.greetingText}
                  onChange={(e) => applyDraft({ greetingText: e.target.value })}
                  placeholder="เช่น สวัสดีปีใหม่ ชาวบ้านแซร์ออ หมู่ที่ 2"
                  disabled={!draft.showGreetingRibbon}
                />
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => applyDraft({ ...DEFAULT_THEME_CONFIG })}
              >
                <RotateCcw className="h-4 w-4" /> คืนค่าเริ่มต้น
              </Button>
              <Button type="button" variant="royal" onClick={handleSave} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                บันทึกธีมและประกาศวิ่ง
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export const MapSettingsTab = () => {
  const { user } = useAuth();
  const { mapConfig, reloadConfig } = useThemeConfig();
  const [draft, setDraft] = useState<MapConfig>(mapConfig);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(mapConfig);
  }, [mapConfig]);

  const handleShareUrlChange = (url: string) => {
    const autoCoords = extractCoordinates(url);
    setDraft((prev) => ({
      ...prev,
      shareUrl: url,
      coordinates: autoCoords ?? prev.coordinates,
    }));
  };

  const handleSave = async () => {
    if (!draft.shareUrl.trim()) {
      return toast.error("กรุณากรอกลิงก์ Google Maps");
    }
    setSaving(true);
    const { error } = await saveVillageConfigRow(
      PORTAL_CONFIG_KEYS.map,
      "ตั้งค่าแผนที่ Google Maps หมู่บ้าน",
      draft,
      user?.id,
    );
    setSaving(false);
    if (error) return toast.error("บันทึกแผนที่ไม่สำเร็จ: " + error.message);
    await reloadConfig();
    toast.success("บันทึกการตั้งค่าแผนที่ Google Maps เรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 space-y-5">
        <div>
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            ตั้งค่าแผนที่ Google Maps ของหมู่บ้าน
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            แก้ไขชื่อสถานที่ ลิงก์นำทาง Google Maps หรือพิกัด GPS ได้ทันที (แสดงทั้งบนหน้าแรกและหน้าติดต่อเรา)
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="map-label">ชื่อหมุดสถานที่</Label>
            <Input
              id="map-label"
              value={draft.placeLabel}
              onChange={(e) => setDraft((p) => ({ ...p, placeLabel: e.target.value }))}
              placeholder="หมู่บ้านแซร์ออ หมู่ที่ 2 (ที่ทำการผู้ใหญ่บ้าน)"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="map-share-url">ลิงก์ Google Maps (สำหรับกดเปิดนำทาง)</Label>
            <Input
              id="map-share-url"
              value={draft.shareUrl}
              onChange={(e) => handleShareUrlChange(e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="map-coords">พิกัด GPS (ละติจูด, ลองจิจูด)</Label>
            <Input
              id="map-coords"
              value={draft.coordinates}
              onChange={(e) => setDraft((p) => ({ ...p, coordinates: e.target.value }))}
              placeholder="13.906938, 102.518957"
            />
            <p className="text-xs text-muted-foreground">
              ใช้ปักหมุดบนแผนที่ฝังอัตโนมัติ (คลิกขวาบน Google Maps เพื่อคัดลอกพิกัดได้)
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="map-embed">โค้ด Embed / ลิงก์ฝังแผนที่เพิ่มเติม (ไม่บังคับ)</Label>
            <Input
              id="map-embed"
              value={draft.embedInput}
              onChange={(e) => setDraft((p) => ({ ...p, embedInput: e.target.value }))}
              placeholder="เว้นว่างเพื่อใช้พิกัด GPS อัตโนมัติ หรือวาง <iframe> จาก Google Maps"
            />
          </div>
        </div>

        <label className="flex items-center justify-between rounded-xl border border-border p-4 bg-secondary/30 cursor-pointer">
          <div>
            <div className="font-medium text-sm">แสดงแผนที่บนหน้าแรกของเว็บไซต์</div>
            <div className="text-xs text-muted-foreground">
              แสดงแผนที่และปุ่มนำทางในโซนติดต่อด่วนหน้าแรก (หน้า "ติดต่อเรา" จะแสดงแผนที่เสมอ)
            </div>
          </div>
          <Switch
            checked={draft.showOnHome}
            onCheckedChange={(v) => setDraft((p) => ({ ...p, showOnHome: v }))}
          />
        </label>

        <div className="space-y-2">
          <Label>ตัวอย่างแผนที่จริง (Live Preview)</Label>
          <VillageMapCard config={draft} heightClass="h-[280px]" />
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setDraft(DEFAULT_MAP_CONFIG)}
          >
            <RotateCcw className="h-4 w-4" /> คืนค่าพิกัดเดิม
          </Button>
          <Button type="button" variant="royal" onClick={handleSave} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            บันทึกแผนที่
          </Button>
        </div>
      </Card>
    </div>
  );
};

export const MenuSettingsTab = () => {
  const { user } = useAuth();
  const { menuItems, reloadConfig } = useThemeConfig();
  const [draft, setDraft] = useState<EditableNavItem[]>(menuItems);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(menuItems);
  }, [menuItems]);

  const updateItem = (idx: number, patch: Partial<EditableNavItem>) => {
    setDraft((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.length) return;
    setDraft((prev) => {
      const next = [...prev];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const addCustomMenu = () => {
    setDraft((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        label: "เมนูใหม่",
        href: "/news",
        visible: true,
        external: false,
      },
    ]);
  };

  const removeItem = (idx: number) => {
    setDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async () => {
    const cleaned = draft
      .map((item) => ({
        ...item,
        label: item.label.trim(),
        href: item.href.trim(),
        external: /^https?:\/\//i.test(item.href.trim()),
      }))
      .filter((item) => item.label && item.href);

    if (cleaned.length === 0) {
      return toast.error("ต้องมีเมนูอย่างน้อย 1 รายการ");
    }

    setSaving(true);
    const { error } = await saveVillageConfigRow(
      PORTAL_CONFIG_KEYS.menu,
      "ตั้งค่าเมนูหลักเว็บไซต์",
      cleaned,
      user?.id,
    );
    setSaving(false);
    if (error) return toast.error("บันทึกเมนูไม่สำเร็จ: " + error.message);
    await reloadConfig();
    toast.success("บันทึกโครงสร้างเมนูเว็บไซต์เรียบร้อยแล้ว");
  };

  return (
    <Card className="p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display font-bold text-lg flex items-center gap-2">
            <MenuIcon className="h-5 w-5 text-primary" />
            จัดการเมนูหลักของเว็บไซต์
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            เปลี่ยนชื่อเมนู ซ่อน/แสดง สลับลำดับ หรือเพิ่มลิงก์เมนูใหม่ได้เองโดยไม่ต้องแก้โค้ด
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addCustomMenu}>
          <Plus className="h-4 w-4" /> เพิ่มเมนูใหม่
        </Button>
      </div>

      <div className="space-y-3">
        {draft.map((item, idx) => (
          <div
            key={item.id}
            className="rounded-xl border border-border p-3.5 bg-secondary/20 grid gap-3 md:grid-cols-[auto_1fr_1fr_auto] items-center"
          >
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                disabled={idx === 0}
                onClick={() => moveItem(idx, -1)}
                aria-label="เลื่อนขึ้น"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                disabled={idx === draft.length - 1}
                onClick={() => moveItem(idx, 1)}
                aria-label="เลื่อนลง"
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">ชื่อเมนูที่แสดง</Label>
              <Input
                value={item.label}
                onChange={(e) => updateItem(idx, { label: e.target.value })}
                placeholder="ชื่อเมนู"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">
                ลิงก์ปลายทาง {item.children?.length ? `(มีเมนูย่อย ${item.children.length} รายการ)` : "(เช่น /news หรือ https://...)"}
              </Label>
              <Input
                value={item.href}
                onChange={(e) => updateItem(idx, { href: e.target.value })}
                placeholder="/contact"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer">
                <Switch
                  checked={item.visible}
                  onCheckedChange={(v) => updateItem(idx, { visible: v })}
                />
                <span>{item.visible ? "แสดง" : "ซ่อน"}</span>
              </label>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() => removeItem(idx)}
                aria-label="ลบเมนู"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-border">
        <Button
          type="button"
          variant="outline"
          onClick={() => setDraft(DEFAULT_EDITABLE_MENU)}
        >
          <RotateCcw className="h-4 w-4" /> คืนค่าเมนูเริ่มต้น
        </Button>
        <Button type="button" variant="royal" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          บันทึกเมนูเว็บไซต์
        </Button>
      </div>
    </Card>
  );
};
