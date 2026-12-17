import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileSearch,
  Loader2,
  MessageSquareWarning,
  Search,
  Send,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import {
  formatComplaintStatus,
  generateTrackingCode,
  normalizeTrackingCode,
  type ComplaintStatus,
} from "@/lib/complaintTracking";
import { copyTextToClipboard } from "@/lib/share";
import { sendComplaintLineAlert } from "@/lib/lineNotify";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  "สาธารณูปโภค (ถนน/ไฟฟ้า/น้ำประปา)",
  "ความสะอาด/ขยะ",
  "ความปลอดภัย",
  "เสียงรบกวน",
  "สิ่งแวดล้อม",
  "อื่นๆ",
];

const RECENT_CODES_KEY = "village-recent-complaint-codes";

interface FormState {
  reporter_name: string;
  contact_phone: string;
  contact_email: string;
  category: string;
  subject: string;
  description: string;
  location: string;
}

interface TrackedComplaint {
  tracking_code: string;
  category: string | null;
  subject: string;
  status: ComplaintStatus;
  admin_note: string | null;
  created_at: string;
  resolved_at: string | null;
}

const empty: FormState = {
  reporter_name: "",
  contact_phone: "",
  contact_email: "",
  category: CATEGORIES[0],
  subject: "",
  description: "",
  location: "",
};

const formatThaiDateTime = (iso: string) => {
  try {
    return new Date(iso).toLocaleString("th-TH", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
};

const ComplaintsPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"submit" | "track">("submit");
  const [form, setForm] = useState<FormState>(empty);
  const [file, setFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Tracking state
  const [trackInput, setTrackInput] = useState("");
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [tracked, setTracked] = useState<TrackedComplaint | null>(null);
  const [trackNotFound, setTrackNotFound] = useState(false);
  const [recentCodes, setRecentCodes] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(RECENT_CODES_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    document.title = "แจ้งเรื่องร้องเรียน & ติดตามสถานะ | หมู่บ้านแซร์ออ ม.2";
  }, []);

  useEffect(() => {
    if (user?.email) {
      setForm((f) => ({ ...f, contact_email: f.contact_email || user.email! }));
    }
  }, [user]);

  const rememberCode = (code: string) => {
    setRecentCodes((prev) => {
      const next = [code, ...prev.filter((c) => c !== code)].slice(0, 5);
      try {
        window.localStorage.setItem(RECENT_CODES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.reporter_name.trim().length < 2) {
      return toast.error("กรุณากรอกชื่อผู้แจ้ง (อย่างน้อย 2 ตัวอักษร)");
    }
    if (form.subject.trim().length < 2) {
      return toast.error("กรุณากรอกหัวข้อเรื่อง");
    }
    if (form.description.trim().length < 5) {
      return toast.error("กรุณากรอกรายละเอียดเพิ่มเติมอย่างน้อย 5 ตัวอักษร");
    }

    const trackingCode = generateTrackingCode();
    setSubmitting(true);
    let attachmentUrl: string | null = null;

    try {
      if (file) {
        if (file.size > 10 * 1024 * 1024) {
          setSubmitting(false);
          return toast.error("ไฟล์แนบต้องไม่เกิน 10MB");
        }
        const ext = file.name.split(".").pop()?.replace(/[^a-zA-Z0-9]/g, "") || "bin";
        const path = `complaints/${trackingCode}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("documents")
          .upload(path, file, { cacheControl: "3600", upsert: false });
        if (upErr) {
          setSubmitting(false);
          return toast.error("อัปโหลดไฟล์แนบไม่สำเร็จ: " + upErr.message);
        }
        const { data } = supabase.storage.from("documents").getPublicUrl(path);
        attachmentUrl = data.publicUrl;
      }

      const { error } = await (supabase as any).from("complaints").insert({
        user_id: user?.id ?? null,
        tracking_code: trackingCode,
        reporter_name: form.reporter_name.trim(),
        contact_phone: form.contact_phone.trim() || null,
        contact_email: form.contact_email.trim() || null,
        category: form.category,
        subject: form.subject.trim(),
        description: form.description.trim(),
        location: form.location.trim() || null,
        attachment_url: attachmentUrl,
      });

      if (error) {
        toast.error("ส่งเรื่องไม่สำเร็จ: " + error.message);
        return;
      }

      rememberCode(trackingCode);
      void sendComplaintLineAlert({
        trackingCode,
        category: form.category,
        subject: form.subject.trim(),
        reporterName: form.reporter_name.trim(),
        location: form.location.trim() || null,
      });
      setSubmittedCode(trackingCode);
      setForm(empty);
      setFile(null);
      toast.success("ส่งเรื่องร้องเรียนเรียบร้อยแล้ว!");
    } finally {
      setSubmitting(false);
    }
  };

  const lookupCode = async (rawCode: string) => {
    const clean = normalizeTrackingCode(rawCode);
    if (!clean) {
      toast.error("กรุณากรอกรหัสติดตามเรื่อง");
      return;
    }

    setTrackingLoading(true);
    setTrackNotFound(false);
    setTracked(null);

    try {
      const { data, error } = await (supabase as any).rpc("get_complaint_status_by_code", {
        _tracking_code: clean,
      });

      if (error) {
        toast.error("ตรวจสอบสถานะไม่สำเร็จ: " + error.message);
        return;
      }

      const row = Array.isArray(data) ? data[0] : data;
      if (!row) {
        setTrackNotFound(true);
        return;
      }
      setTracked(row as TrackedComplaint);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    lookupCode(trackInput);
  };

  const handleCopyCode = async (code: string) => {
    const ok = await copyTextToClipboard(code);
    if (ok) {
      setCopiedCode(true);
      toast.success("คัดลอกรหัสติดตามเรียบร้อยแล้ว");
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const statusInfo = tracked ? formatComplaintStatus(tracked.status) : null;

  return (
    <SiteLayout>
      <section className="bg-gradient-primary text-primary-foreground py-12 md:py-16 ribbon-gold">
        <div className="container">
          <h1 className="font-display font-bold text-3xl md:text-4xl">
            แจ้งเรื่องร้องเรียนและติดตามสถานะ
          </h1>
          <p className="text-primary-foreground/85 text-sm md:text-base mt-2 max-w-2xl">
            แจ้งปัญหาไฟฟ้า ประปา ถนน หรือข้อเสนอแนะถึงผู้ใหญ่บ้านได้ทันทีโดยไม่ต้องสมัครสมาชิก พร้อมรับรหัสติดตามผลการทำงาน
          </p>
        </div>
      </section>

      <section className="py-10 md:py-14 bg-background">
        <div className="container max-w-3xl">
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as "submit" | "track")}
            className="space-y-6"
          >
            <TabsList className="grid grid-cols-2 w-full h-12 rounded-xl p-1">
              <TabsTrigger value="submit" className="rounded-lg text-sm sm:text-base font-medium gap-2">
                <MessageSquareWarning className="h-4 w-4" />
                แจ้งเรื่องใหม่
              </TabsTrigger>
              <TabsTrigger value="track" className="rounded-lg text-sm sm:text-base font-medium gap-2">
                <FileSearch className="h-4 w-4" />
                ติดตามสถานะเรื่อง
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Submit New Complaint (No Login Required) */}
            <TabsContent value="submit" className="space-y-5">
              {submittedCode ? (
                <Card className="p-6 sm:p-8 rounded-2xl border-2 border-accent/60 bg-card text-center space-y-5 shadow-md">
                  <div className="h-14 w-14 rounded-2xl bg-success/15 text-success flex items-center justify-center mx-auto">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-2xl text-foreground">
                      ส่งเรื่องร้องเรียนเรียบร้อยแล้ว
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1.5">
                      กรุณาจดหรือคัดลอกรหัสติดตามด้านล่างไว้สำหรับตรวจสอบความคืบหน้าได้ตลอดเวลา
                    </p>
                  </div>

                  <div className="inline-flex flex-col sm:flex-row items-center gap-3 rounded-2xl bg-secondary border border-border px-6 py-4">
                    <span className="font-display font-extrabold text-xl sm:text-2xl tracking-wider text-primary tabular-nums">
                      {submittedCode}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleCopyCode(submittedCode)}
                      className="rounded-xl bg-card"
                    >
                      {copiedCode ? (
                        <Check className="h-4 w-4 text-success" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                      {copiedCode ? "คัดลอกแล้ว" : "คัดลอกรหัส"}
                    </Button>
                  </div>

                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <Button
                      type="button"
                      variant="royal"
                      className="rounded-xl"
                      onClick={() => {
                        setTrackInput(submittedCode);
                        setActiveTab("track");
                        lookupCode(submittedCode);
                      }}
                    >
                      <FileSearch className="h-4 w-4" />
                      เช็กสถานะเรื่องนี้ทันที
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => setSubmittedCode(null)}
                    >
                      แจ้งเรื่องเพิ่มเติม
                    </Button>
                  </div>
                </Card>
              ) : (
                <>
                  <Card className="p-4 rounded-2xl border-border/80 bg-secondary/45 flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div className="text-sm text-foreground/90">
                      <span className="font-semibold">ส่งเรื่องได้ทันทีไม่ต้องสมัครสมาชิก</span> — ข้อมูลชื่อและเบอร์โทรของท่านจะแสดงเฉพาะผู้ใหญ่บ้านและเจ้าหน้าที่เพื่อใช้ติดต่อกลับเท่านั้น
                    </div>
                  </Card>

                  <Card className="p-5 md:p-7 rounded-2xl border-border/80 shadow-sm">
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="c-name">ชื่อผู้แจ้ง *</Label>
                          <Input
                            id="c-name"
                            value={form.reporter_name}
                            onChange={(e) => setForm((f) => ({ ...f, reporter_name: e.target.value }))}
                            placeholder="ชื่อ - นามสกุล หรือชื่อเล่น"
                            required
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="c-cat">หมวดเรื่อง</Label>
                          <Select
                            value={form.category}
                            onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}
                          >
                            <SelectTrigger id="c-cat"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {CATEGORIES.map((c) => (
                                <SelectItem key={c} value={c}>{c}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="c-phone">เบอร์โทรติดต่อกลับ</Label>
                          <Input
                            id="c-phone"
                            value={form.contact_phone}
                            onChange={(e) => setForm((f) => ({ ...f, contact_phone: e.target.value }))}
                            placeholder="08x-xxx-xxxx"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="c-email">อีเมล (ไม่บังคับ)</Label>
                          <Input
                            id="c-email"
                            type="email"
                            value={form.contact_email}
                            onChange={(e) => setForm((f) => ({ ...f, contact_email: e.target.value }))}
                            placeholder="name@example.com"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="c-subj">หัวข้อเรื่อง *</Label>
                        <Input
                          id="c-subj"
                          value={form.subject}
                          onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                          placeholder="เช่น ไฟส่องสว่างซอย 2 ดับ / ท่อน้ำประปาแตก"
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="c-loc">สถานที่ / จุดเกิดเหตุ</Label>
                        <Input
                          id="c-loc"
                          value={form.location}
                          onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                          placeholder="เช่น หน้าบ้านเลขที่ 42 ซอย 3 หรือใกล้ศาลาประชาคม"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="c-desc">รายละเอียด *</Label>
                        <Textarea
                          id="c-desc"
                          value={form.description}
                          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                          placeholder="กรุณาอธิบายปัญหาหรือข้อเสนอแนะเพื่อให้เจ้าหน้าที่เข้าแก้ไขได้ตรงจุด..."
                          rows={5}
                          required
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="c-file">แนบรูปภาพจุดเกิดเหตุ / เอกสาร (ไม่บังคับ, ไม่เกิน 10MB)</Label>
                        <div className="flex items-center gap-3">
                          <Input
                            id="c-file"
                            type="file"
                            accept="image/*,.pdf,.doc,.docx"
                            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                          />
                          {file && (
                            <span className="text-xs text-muted-foreground truncate max-w-[180px]">
                              {file.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          className="rounded-xl"
                          onClick={() => {
                            setForm(empty);
                            setFile(null);
                          }}
                          disabled={submitting}
                        >
                          ล้างฟอร์ม
                        </Button>
                        <Button type="submit" variant="royal" className="rounded-xl" disabled={submitting}>
                          {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4" />
                          )}
                          ส่งเรื่องร้องเรียน
                        </Button>
                      </div>
                    </form>
                  </Card>
                </>
              )}
            </TabsContent>

            {/* Tab 2: Track Complaint Status */}
            <TabsContent value="track" className="space-y-5">
              <Card className="p-5 md:p-7 rounded-2xl border-border/80 shadow-sm space-y-4">
                <div>
                  <h2 className="font-display font-bold text-xl text-foreground">
                    ตรวจสอบสถานะเรื่องร้องเรียน
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    กรอกรหัสติดตามที่ได้รับหลังส่งเรื่อง (เช่น MU2-2569-XXXXXX)
                  </p>
                </div>

                <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={trackInput}
                      onChange={(e) => setTrackInput(e.target.value)}
                      placeholder="MU2-2569-XXXXXX"
                      className="pl-10 h-11 rounded-xl font-medium uppercase"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="royal"
                    className="h-11 px-6 rounded-xl"
                    disabled={trackingLoading}
                  >
                    {trackingLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Search className="h-4 w-4" />
                    )}
                    ตรวจสอบสถานะ
                  </Button>
                </form>

                {recentCodes.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">รหัสล่าสุดในเครื่องนี้:</span>
                    {recentCodes.map((code) => (
                      <button
                        type="button"
                        key={code}
                        onClick={() => {
                          setTrackInput(code);
                          lookupCode(code);
                        }}
                        className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-primary hover:bg-primary hover:text-primary-foreground transition-base tabular-nums"
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                )}
              </Card>

              {trackNotFound && (
                <Card className="p-8 rounded-2xl text-center border-dashed">
                  <FileSearch className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
                  <p className="font-medium text-foreground">ไม่พบข้อมูลรหัสติดตามนี้</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    กรุณาตรวจสอบตัวอักษรและขีดกลางให้ถูกต้องอีกครั้ง
                  </p>
                </Card>
              )}

              {tracked && statusInfo && (
                <Card className="p-6 rounded-2xl border-border/80 shadow-md space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-border">
                    <div>
                      <div className="text-xs font-semibold text-primary tracking-wider tabular-nums">
                        รหัสติดตาม: {tracked.tracking_code}
                      </div>
                      <h3 className="font-display font-bold text-xl text-foreground mt-1">
                        {tracked.subject}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                        {tracked.category && <Badge variant="secondary">{tracked.category}</Badge>}
                        <span>แจ้งเมื่อ {formatThaiDateTime(tracked.created_at)}</span>
                      </div>
                    </div>
                    <Badge className={cn("px-3 py-1 text-xs font-semibold", statusInfo.badgeClass)}>
                      {statusInfo.label}
                    </Badge>
                  </div>

                  {/* 3-Step Visual Progress */}
                  {statusInfo.step > 0 && (
                    <div className="grid grid-cols-3 gap-2 sm:gap-4">
                      {[
                        { step: 1, label: "รับเรื่องแล้ว", icon: Clock },
                        { step: 2, label: "กำลังดำเนินการ", icon: Wrench },
                        { step: 3, label: "แก้ไขเสร็จสิ้น", icon: CheckCircle2 },
                      ].map((item) => {
                        const Icon = item.icon;
                        const active = statusInfo.step >= item.step;
                        return (
                          <div
                            key={item.step}
                            className={cn(
                              "rounded-xl p-3 text-center border transition-base",
                              active
                                ? "bg-secondary border-primary/40 text-primary"
                                : "bg-muted/40 border-border text-muted-foreground",
                            )}
                          >
                            <Icon className="h-5 w-5 mx-auto mb-1.5" />
                            <div className="text-xs sm:text-sm font-semibold">{item.label}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <p className="text-sm text-foreground/85 leading-relaxed">
                    {statusInfo.description}
                  </p>

                  {tracked.admin_note && (
                    <div className="rounded-xl bg-secondary/50 border border-border p-4">
                      <div className="text-xs font-semibold text-primary mb-1">
                        หมายเหตุ / ความคืบหน้าจากเจ้าหน้าที่
                      </div>
                      <p className="text-sm text-foreground whitespace-pre-line">
                        {tracked.admin_note}
                      </p>
                    </div>
                  )}

                  {tracked.resolved_at && (
                    <p className="text-xs text-muted-foreground">
                      อัปเดตปิดเรื่องเมื่อ: {formatThaiDateTime(tracked.resolved_at)}
                    </p>
                  )}
                </Card>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </SiteLayout>
  );
};

export default ComplaintsPage;
