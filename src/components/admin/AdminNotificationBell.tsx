import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell,
  CheckCircle2,
  Clock,
  ExternalLink,
  RefreshCw,
  Wrench,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import type { ComplaintStatus } from "@/lib/complaintTracking";
import { cn } from "@/lib/utils";

interface ComplaintNotifRow {
  id: string;
  tracking_code: string | null;
  subject: string;
  reporter_name: string;
  status: ComplaintStatus;
  created_at: string;
}

const STATUS_BADGE: Record<
  ComplaintStatus,
  { label: string; cls: string; icon: typeof Clock }
> = {
  pending: {
    label: "รอดำเนินการ",
    cls: "bg-destructive/15 text-destructive border-destructive/30",
    icon: Clock,
  },
  in_progress: {
    label: "กำลังดำเนินการ",
    cls: "bg-accent/25 text-accent-foreground border-accent/40",
    icon: Wrench,
  },
  resolved: {
    label: "แก้ไขแล้ว",
    cls: "bg-success/15 text-success border-success/30",
    icon: CheckCircle2,
  },
  rejected: {
    label: "ยกเลิก",
    cls: "bg-muted text-muted-foreground border-border",
    icon: XCircle,
  },
};

function formatShortTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("th-TH", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function useComplaintAlertCounts() {
  const [rows, setRows] = useState<ComplaintNotifRow[]>([]);
  const [counts, setCounts] = useState({ pending: 0, in_progress: 0, resolved: 0, rejected: 0 });
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await (supabase as any)
        .from("complaints")
        .select("id,tracking_code,subject,reporter_name,status,created_at")
        .order("created_at", { ascending: false })
        .limit(30);

      const list = (data ?? []) as ComplaintNotifRow[];
      setRows(list.slice(0, 8));
      const next = { pending: 0, in_progress: 0, resolved: 0, rejected: 0 };
      list.forEach((r) => {
        if (r.status in next) next[r.status]++;
      });
      setCounts(next);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 30_000);
    const channel = supabase
      .channel("admin-complaints-bell")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "complaints" },
        () => {
          refresh();
        },
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [refresh]);

  return {
    rows,
    counts,
    activeCount: counts.pending + counts.in_progress,
    loading,
    refresh,
  };
}

export const AdminNotificationBell = ({
  rows,
  counts,
  activeCount,
  loading,
  onRefresh,
}: {
  rows: ComplaintNotifRow[];
  counts: { pending: number; in_progress: number; resolved: number; rejected: number };
  activeCount: number;
  loading: boolean;
  onRefresh: () => void;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`แจ้งเตือนเรื่องร้องเรียน (${activeCount} เรื่องที่รอดำเนินการ)`}
          className="relative rounded-full h-9 w-9 border-border/80"
        >
          <Bell className={cn("h-4 w-4", activeCount > 0 ? "text-primary" : "text-muted-foreground")} />
          {activeCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-destructive text-destructive-foreground text-[11px] font-bold flex items-center justify-center shadow-sm tabular-nums animate-pulse">
              {activeCount > 99 ? "99+" : activeCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" className="w-[340px] sm:w-[380px] p-0 overflow-hidden rounded-2xl shadow-elegant">
        <div className="px-4 py-3 bg-gradient-primary text-primary-foreground flex items-center justify-between gap-2">
          <div>
            <div className="font-display font-bold text-sm flex items-center gap-1.5">
              <Bell className="h-4 w-4 text-accent" />
              แจ้งเตือนเรื่องร้องเรียน
            </div>
            <div className="text-[11px] text-primary-foreground/80 mt-0.5">
              รอตรวจสอบ {counts.pending} · กำลังดำเนินการ {counts.in_progress} · เสร็จแล้ว {counts.resolved}
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            aria-label="รีเฟรชรายการ"
            className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
          >
            <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          </Button>
        </div>

        {/* Status Summary Pills */}
        <div className="grid grid-cols-3 gap-1.5 p-2.5 bg-secondary/40 border-b border-border text-center">
          <div className="rounded-lg bg-card border border-border py-1.5 px-2">
            <div className="text-[10px] text-muted-foreground">รอดำเนินการ</div>
            <div className="font-display font-bold text-base text-destructive tabular-nums">
              {counts.pending}
            </div>
          </div>
          <div className="rounded-lg bg-card border border-border py-1.5 px-2">
            <div className="text-[10px] text-muted-foreground">กำลังแก้ไข</div>
            <div className="font-display font-bold text-base text-primary tabular-nums">
              {counts.in_progress}
            </div>
          </div>
          <div className="rounded-lg bg-card border border-border py-1.5 px-2">
            <div className="text-[10px] text-muted-foreground">แก้ไขแล้ว</div>
            <div className="font-display font-bold text-base text-success tabular-nums">
              {counts.resolved}
            </div>
          </div>
        </div>

        {/* Latest items */}
        <div className="max-h-80 overflow-y-auto divide-y divide-border">
          {rows.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              ยังไม่มีเรื่องร้องเรียนในระบบ
            </div>
          ) : (
            rows.map((r) => {
              const meta = STATUS_BADGE[r.status] ?? STATUS_BADGE.pending;
              const Icon = meta.icon;
              return (
                <Link
                  key={r.id}
                  to="/admin/complaints"
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 hover:bg-secondary/50 transition-base"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {r.tracking_code && (
                        <div className="text-[11px] font-semibold text-primary tabular-nums">
                          {r.tracking_code}
                        </div>
                      )}
                      <div className="text-sm font-semibold text-foreground line-clamp-1">
                        {r.subject}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        โดย {r.reporter_name} · {formatShortTime(r.created_at)}
                      </div>
                    </div>
                    <Badge variant="outline" className={cn("shrink-0 text-[10px] gap-1", meta.cls)}>
                      <Icon className="h-3 w-3" />
                      {meta.label}
                    </Badge>
                  </div>
                </Link>
              );
            })
          )}
        </div>

        <div className="p-2.5 border-t border-border bg-secondary/30">
          <Button
            asChild
            size="sm"
            variant="royal"
            className="w-full rounded-xl"
            onClick={() => setOpen(false)}
          >
            <Link to="/admin/complaints">
              จัดการเรื่องร้องเรียนทั้งหมด
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
