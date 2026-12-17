import { useState } from "react";
import { Check, Copy, ExternalLink, MapPin, Navigation } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { resolveMapEmbedUrl, type MapConfig } from "@/config/map";
import { SITE_INFO } from "@/config/site";
import { copyTextToClipboard } from "@/lib/share";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface VillageMapCardProps {
  config: MapConfig;
  heightClass?: string;
  className?: string;
}

export const VillageMapCard = ({
  config,
  heightClass = "h-[320px] sm:h-[360px]",
  className,
}: VillageMapCardProps) => {
  const [copied, setCopied] = useState(false);
  const embedUrl = resolveMapEmbedUrl(config);

  const handleCopyCoords = async () => {
    const text = config.coordinates || config.shareUrl;
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      toast.success("คัดลอกพิกัดแผนที่เรียบร้อยแล้ว");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("ไม่สามารถคัดลอกพิกัดได้");
    }
  };

  return (
    <Card className={cn("overflow-hidden border-border/80 rounded-2xl shadow-md bg-card", className)}>
      <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-secondary/40">
        <div className="flex items-start gap-3 min-w-0">
          <span className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shrink-0 shadow-sm">
            <MapPin className="h-5 w-5 text-accent" />
          </span>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-base sm:text-lg text-foreground truncate">
              {config.placeLabel || SITE_INFO.villageName}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">
              {SITE_INFO.fullAddress}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {config.coordinates && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyCoords}
              className="rounded-xl"
            >
              {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
              <span className="hidden sm:inline">{copied ? "คัดลอกแล้ว" : "คัดลอกพิกัด"}</span>
            </Button>
          )}
          <Button asChild size="sm" variant="royal" className="rounded-xl">
            <a href={config.shareUrl} target="_blank" rel="noopener noreferrer">
              <Navigation className="h-4 w-4" />
              เปิดนำทาง Google Maps
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          </Button>
        </div>
      </div>

      <div className={cn("w-full bg-muted relative z-0 isolate overflow-hidden", heightClass)}>
        <iframe
          src={embedUrl}
          title={config.placeLabel || "แผนที่หมู่บ้านแซร์ออ หมู่ที่ 2"}
          className="w-full h-full border-0 relative z-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </div>
    </Card>
  );
};
