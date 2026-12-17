import { useEffect, useState } from "react";
import { ArrowUp, Phone } from "lucide-react";
import { SITE_INFO } from "@/config/site";
import { cn } from "@/lib/utils";

export const FloatingQuickTools = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cn(
        "fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2 transition-all duration-300",
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none",
      )}
    >
      <button
        type="button"
        aria-label="กลับขึ้นด้านบน"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="h-10 w-10 rounded-full bg-card/95 backdrop-blur border border-border text-primary shadow-md hover:shadow-lg hover:bg-secondary flex items-center justify-center transition-base"
      >
        <ArrowUp className="h-4 w-4" />
      </button>

      <a
        href={`tel:${SITE_INFO.headman.phoneRaw}`}
        aria-label="โทรด่วนหาผู้ใหญ่บ้าน"
        className="inline-flex items-center gap-2 rounded-full bg-gradient-gold text-gold-foreground font-semibold text-xs sm:text-sm px-3.5 py-2.5 shadow-gold hover:scale-[1.03] transition-base"
      >
        <Phone className="h-4 w-4" />
        <span className="hidden md:inline">โทรด่วนผู้ใหญ่บ้าน</span>
      </a>
    </div>
  );
};
