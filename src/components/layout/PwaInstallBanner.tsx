import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "village-pwa-install-dismissed";

export const PwaInstallBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return window.sessionStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed bottom-5 left-4 z-40 max-w-xs sm:max-w-sm rounded-2xl bg-card border-2 border-accent/60 shadow-elegant p-3.5 flex items-center gap-3 animate-fade-in-up">
      <img
        src="/icon-village.svg"
        alt="ไอคอนแอปหมู่บ้านแซร์ออ ม.2"
        className="h-11 w-11 rounded-xl shrink-0 shadow-sm"
      />
      <div className="min-w-0 flex-1">
        <div className="font-display font-bold text-sm text-foreground leading-tight">
          ติดตั้งแอปบ้านแซร์ออ ม.2
        </div>
        <div className="text-xs text-muted-foreground mt-0.5">
          เปิดอ่านข่าวและโทรฉุกเฉินได้ทันทีจากหน้าจอมือถือ
        </div>
      </div>
      <Button
        type="button"
        size="sm"
        variant="royal"
        onClick={handleInstall}
        className="rounded-xl shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        ติดตั้ง
      </Button>
      <button
        type="button"
        aria-label="ปิดแถบติดตั้งแอป"
        onClick={handleDismiss}
        className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-base shrink-0"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};
