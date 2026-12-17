import { useEffect, useState } from "react";
import {
  BarChart3,
  BellRing,
  Loader2,
  PhoneCall,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_EMERGENCY_CONTACTS,
  DEFAULT_VILLAGE_STATS,
  VILLAGE_EXTRA_CONFIG_KEYS,
  type EmergencyCategory,
  type EmergencyContactItem,
  type VillageStatIcon,
  type VillageStatItem,
} from "@/config/villageInfo";
import { saveVillageConfigRow } from "@/hooks/use-portal-config";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export const VillageStatsAndEmergencyTab = () => {
  const { user } = useAuth();
  const { villageStats, emergencyContacts, reloadConfig } = useThemeConfig();
  const [statsDraft, setStatsDraft] = useState<VillageStatItem[]>(villageStats);
  const [emergencyDraft, setEmergencyDraft] = useState<EmergencyContactItem[]>(emergencyContacts);
  const [savingStats, setSavingStats] = useState(false);
  const [savingEmergency, setSavingEmergency] = useState(false);

  useEffect(() => {
    setStatsDraft(villageStats);
  }, [villageStats]);

  useEffect(() => {
    setEmergencyDraft(emergencyContacts);
  }, [emergencyContacts]);

  const updateStat = (idx: number, patch: Partial<VillageStatItem>) => {
    setStatsDraft((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  };

  const addStat = () => {
    setStatsDraft((prev) => [
      ...prev,
      { id: `stat-${Date.now()}`, label: "ข้อมูลใหม่", value: "0", unit: "", icon: "home" },
    ]);
  };

  const saveStats = async () => {
    const cleaned = statsDraft
      .map((s) => ({ ...s, label: s.label.trim(), value: s.value.trim(), unit: s.unit.trim() }))
      .filter((s) => s.label && s.value);
    if (cleaned.length === 0) return toast.error("กรุณากรอกข้อมูลอย่างน้อย 1 รายการ");

    setSavingStats(true);
    const { error } = await saveVillageConfigRow(
      VILLAGE_EXTRA_CONFIG_KEYS.stats,
      "ข้อมูลตัวเลขหมู่บ้าน (Infographic)",
      cleaned,
      user?.id,
    );
    setSavingStats(false);
    if (error) return toast.error("บันทึกข้อมูลหมู่บ้านไม่สำเร็จ: " + error.message);
    await reloadConfig();
    toast.success("บันทึกข้อมูลตัวเลขหมู่บ้านเรียบร้อยแล้ว");
  };

  const updateEmergency = (idx: number, patch: Partial<EmergencyContactItem>) => {
    setEmergencyDraft((prev) => prev.map((c, i) => (i === idx ? { ...c, ...patch } : c)));
  };

  const addEmergency = () => {
    setEmergencyDraft((prev) => [
      ...prev,
      {
        id: `em-${Date.now()}`,
        name: "รพ.สต. / หน่วยงานท้องถิ่น",
        phone: "",
        note: "",
        category: "medical",
      },
    ]);
  };

  const saveEmergency = async () => {
    const cleaned = emergencyDraft
      .map((c) => ({ ...c, name: c.name.trim(), phone: c.phone.trim(), note: c.note.trim() }))
      .filter((c) => c.name && c.phone);
    if (cleaned.length === 0) return toast.error("กรุณากรอกเบอร์ฉุกเฉินอย่างน้อย 1 รายการ");

    setSavingEmergency(true);
    const { error } = await saveVillageConfigRow(
      VILLAGE_EXTRA_CONFIG_KEYS.emergency,
      "ศูนย์รวมเบอร์โทรฉุกเฉิน",
      cleaned,
      user?.id,
    );
    setSavingEmergency(false);
    if (error) return toast.error("บันทึกเบอร์ฉุกเฉินไม่สำเร็จ: " + error.message);
    await reloadConfig();
    toast.success("บันทึกศูนย์รวมเบอร์โทรฉุกเฉินเรียบร้อยแล้ว");
  };

  return (
    <div className="space-y-6">
      {/* Village Infographic Stats Editor */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-primary" />
              ข้อมูลตัวเลขหมู่บ้าน (Village Infographic)
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              แสดงเป็นการ์ดข้อมูลสำคัญบนหน้าแรก (เช่น จำนวนครัวเรือน, ประชากร, คุ้ม, กลุ่มอาชีพ)
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addStat}>
            <Plus className="h-4 w-4" /> เพิ่มการ์ดข้อมูล
          </Button>
        </div>

        <div className="space-y-3">
          {statsDraft.map((s, idx) => (
            <div
              key={s.id}
              className="rounded-xl border border-border p-3.5 bg-secondary/20 grid gap-3 md:grid-cols-[1.2fr_1fr_1.2fr_140px_auto] items-end"
            >
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">หัวข้อ</Label>
                <Input
                  value={s.label}
                  onChange={(e) => updateStat(idx, { label: e.target.value })}
                  placeholder="เช่น จำนวนครัวเรือน"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">ตัวเลข / ค่าเด่น</Label>
                <Input
                  value={s.value}
                  onChange={(e) => updateStat(idx, { value: e.target.value })}
                  placeholder="เช่น 245"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">คำอธิบาย / หน่วย</Label>
                <Input
                  value={s.unit}
                  onChange={(e) => updateStat(idx, { unit: e.target.value })}
                  placeholder="เช่น ครัวเรือน"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">ไอคอน</Label>
                <Select
                  value={s.icon}
                  onValueChange={(v) => updateStat(idx, { icon: v as VillageStatIcon })}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">บ้าน / ครัวเรือน</SelectItem>
                    <SelectItem value="users">ประชากร / คน</SelectItem>
                    <SelectItem value="map">พื้นที่ / พิกัด</SelectItem>
                    <SelectItem value="sprout">เกษตร / OTOP</SelectItem>
                    <SelectItem value="building">อาคาร / รหัส</SelectItem>
                    <SelectItem value="award">รางวัล / ความภาคภูมิใจ</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive"
                onClick={() => setStatsDraft((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="ลบการ์ด"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => setStatsDraft(DEFAULT_VILLAGE_STATS)}
          >
            <RotateCcw className="h-4 w-4" /> คืนค่าเริ่มต้น
          </Button>
          <Button type="button" variant="royal" onClick={saveStats} disabled={savingStats}>
            {savingStats ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            บันทึกตัวเลขหมู่บ้าน
          </Button>
        </div>
      </Card>

      {/* Emergency Quick Dial Editor */}
      <Card className="p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="font-display font-bold text-lg flex items-center gap-2">
              <PhoneCall className="h-5 w-5 text-primary" />
              ศูนย์รวมเบอร์โทรฉุกเฉิน 1 แตะ
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              เพิ่มเบอร์ รพ.สต.แซร์ออ, สภ.วัฒนานคร, อบต.แซร์ออ หรือเบอร์สำคัญในพื้นที่ได้ทันที
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addEmergency}>
            <Plus className="h-4 w-4" /> เพิ่มเบอร์ฉุกเฉิน
          </Button>
        </div>

        <div className="space-y-3">
          {emergencyDraft.map((c, idx) => (
            <div
              key={c.id}
              className="rounded-xl border border-border p-3.5 bg-secondary/20 grid gap-3 md:grid-cols-[1.2fr_150px_1.2fr_140px_auto] items-end"
            >
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">ชื่อหน่วยงาน / ผู้ติดต่อ</Label>
                <Input
                  value={c.name}
                  onChange={(e) => updateEmergency(idx, { name: e.target.value })}
                  placeholder="เช่น รพ.สต.แซร์ออ"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">เบอร์โทร</Label>
                <Input
                  value={c.phone}
                  onChange={(e) => updateEmergency(idx, { phone: e.target.value })}
                  placeholder="037-xxx-xxx"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">คำอธิบายสั้น</Label>
                <Input
                  value={c.note}
                  onChange={(e) => updateEmergency(idx, { note: e.target.value })}
                  placeholder="เช่น บริการ 24 ชม."
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs text-muted-foreground">ประเภท</Label>
                <Select
                  value={c.category}
                  onValueChange={(v) =>
                    updateEmergency(idx, { category: v as EmergencyCategory })
                  }
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="headman">ผู้ใหญ่บ้าน</SelectItem>
                    <SelectItem value="medical">การแพทย์ / กู้ชีพ</SelectItem>
                    <SelectItem value="police">ตำรวจ / เหตุด่วน</SelectItem>
                    <SelectItem value="fire">ดับเพลิง</SelectItem>
                    <SelectItem value="utility">ไฟฟ้า / ประปา</SelectItem>
                    <SelectItem value="disaster">ภัยพิบัติ / ทั่วไป</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive"
                onClick={() => setEmergencyDraft((prev) => prev.filter((_, i) => i !== idx))}
                aria-label="ลบเบอร์โทร"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-border">
          <Button
            type="button"
            variant="outline"
            onClick={() => setEmergencyDraft(DEFAULT_EMERGENCY_CONTACTS)}
          >
            <RotateCcw className="h-4 w-4" /> คืนค่าเบอร์พื้นฐาน
          </Button>
          <Button
            type="button"
            variant="royal"
            onClick={saveEmergency}
            disabled={savingEmergency}
          >
            {savingEmergency ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            บันทึกเบอร์ฉุกเฉิน
          </Button>
        </div>
      </Card>

      {/* LINE Messaging API Setup Info */}
      <Card className="p-5 bg-secondary/35 border-border/80 space-y-2">
        <h3 className="font-display font-bold text-base flex items-center gap-2 text-foreground">
          <BellRing className="h-4 w-4 text-primary" />
          แจ้งเตือนเรื่องร้องเรียนเข้า LINE อัตโนมัติ (LINE Messaging API)
        </h3>
        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
          เว็บไซต์ได้ติดตั้งฟังก์ชัน <code className="px-1.5 py-0.5 rounded bg-card border border-border">netlify/functions/notify-line.ts</code> ไว้เรียบร้อยแล้ว เมื่อนำเว็บขึ้น Netlify เพียงเพิ่ม Environment Variables 2 ค่า ได้แก่{" "}
          <code className="px-1.5 py-0.5 rounded bg-card border border-border">LINE_CHANNEL_ACCESS_TOKEN</code> และ{" "}
          <code className="px-1.5 py-0.5 rounded bg-card border border-border">LINE_TARGET_ID</code> ระบบจะส่งแจ้งเตือนเรื่องร้องเรียนใหม่พร้อมรหัสติดตามเข้าไลน์ผู้ใหญ่บ้าน/กลุ่มคณะกรรมการทันที
        </p>
      </Card>
    </div>
  );
};
