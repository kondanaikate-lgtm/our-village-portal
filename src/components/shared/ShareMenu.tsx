import { useState } from "react";
import { Check, Facebook, Link as LinkIcon, MessageCircle, Share2, Smartphone } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  buildSocialShareUrls,
  canNativeShare,
  copyTextToClipboard,
  triggerNativeShare,
} from "@/lib/share";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ShareMenuProps {
  url: string;
  title: string;
  excerpt?: string | null;
  triggerLabel?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  iconOnly?: boolean;
  className?: string;
}

export const ShareMenu = ({
  url,
  title,
  excerpt,
  triggerLabel = "แชร์ข่าว",
  variant = "outlineGold",
  size = "sm",
  iconOnly = false,
  className,
}: ShareMenuProps) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const openSocial = (target: "facebook" | "line" | "twitter") => {
    const links = buildSocialShareUrls(url, title);
    window.open(links[target], "_blank", "noopener,noreferrer,width=600,height=600");
    setOpen(false);
  };

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopied(true);
      toast.success("คัดลอกลิงก์ข่าวเรียบร้อยแล้ว พร้อมส่งต่อได้เลย");
      setTimeout(() => setCopied(false), 2200);
    } else {
      toast.error("ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกลิงก์จากช่องด้านบน");
    }
  };

  const handleNativeShare = async () => {
    const result = await triggerNativeShare({
      title,
      text: excerpt ?? title,
      url,
    });
    if (result === "shared") {
      setOpen(false);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          size={iconOnly ? "icon" : size}
          variant={variant}
          aria-label={triggerLabel}
          title={triggerLabel}
          onClick={(e) => {
            e.stopPropagation();
          }}
          className={cn(iconOnly && "h-9 w-9 rounded-full", className)}
        >
          <Share2 className={size === "sm" || iconOnly ? "h-4 w-4" : "h-4 w-4"} />
          {!iconOnly && <span>{triggerLabel}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-64 p-2.5 shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="px-2 pb-2 text-xs font-medium text-muted-foreground border-b border-border mb-1.5">
          แชร์ข่าวสารนี้ให้เพื่อนบ้าน
        </p>
        <div className="grid gap-1">
          {canNativeShare() && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="justify-start font-medium"
              onClick={handleNativeShare}
            >
              <Smartphone className="h-4 w-4 mr-2 text-primary" />
              แชร์ผ่านแอปในเครื่อง...
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="justify-start"
            onClick={() => openSocial("line")}
          >
            <MessageCircle className="h-4 w-4 mr-2 text-[#06C755]" />
            แชร์ไปที่ LINE
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="justify-start"
            onClick={() => openSocial("facebook")}
          >
            <Facebook className="h-4 w-4 mr-2 text-[#1877F2]" />
            แชร์ไปที่ Facebook
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="justify-start"
            onClick={() => openSocial("twitter")}
          >
            <Share2 className="h-4 w-4 mr-2 text-foreground" />
            แชร์ไปที่ X (Twitter)
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="justify-start mt-1"
            onClick={handleCopy}
          >
            {copied ? (
              <Check className="h-4 w-4 mr-2 text-success" />
            ) : (
              <LinkIcon className="h-4 w-4 mr-2 text-primary" />
            )}
            {copied ? "คัดลอกลิงก์แล้ว!" : "คัดลอกลิงก์ข่าว"}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
