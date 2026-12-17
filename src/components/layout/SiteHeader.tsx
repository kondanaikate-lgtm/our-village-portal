import { Link, useLocation } from "react-router-dom";
import {
  ChevronDown,
  ExternalLink,
  LogIn,
  Menu,
  Phone,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { SITE_INFO } from "@/config/site";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useAccessibility } from "@/contexts/AccessibilityContext";
import { useThemeConfig } from "@/contexts/ThemeConfigContext";
import { useSiteSettings } from "@/hooks/use-site-settings";
import { GlobalSearchDialog } from "./GlobalSearchDialog";
import { FestivalGreetingRibbon } from "./FestivalDecor";

export const SiteHeader = () => {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();
  const { user, isAdmin } = useAuth();
  const { settings } = useSiteSettings();
  const { visibleMenuItems } = useThemeConfig();
  const { fontScale, setFontScale } = useAccessibility();

  const isActive = (href: string) =>
    location.pathname === href || location.pathname.startsWith(href + "/");

  return (
    <header className="sticky top-0 z-50 w-full">
      <FestivalGreetingRibbon />

      {/* Top utility bar: Quick call + all-ages font size control */}
      <div className="bg-primary-deep text-primary-foreground/95 text-xs border-b border-primary-foreground/10">
        <div className="container flex h-10 items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="hidden md:inline truncate text-primary-foreground/85">
              ยินดีต้อนรับสู่ {settings.siteName} · {SITE_INFO.shortAddress}
            </span>
            <a
              href={`tel:${SITE_INFO.headman.phoneRaw}`}
              className="inline-flex items-center gap-1.5 font-semibold text-accent hover:text-accent-glow transition-base shrink-0"
            >
              <Phone className="h-3.5 w-3.5" />
              <span className="tabular-nums">{SITE_INFO.headman.phone}</span>
            </a>
          </div>

          <div
            className="flex items-center gap-1 shrink-0"
            role="group"
            aria-label="ปรับขนาดตัวอักษร"
          >
            <span className="hidden sm:inline text-primary-foreground/75 mr-1">
              ขนาดตัวอักษร:
            </span>
            {(
              [
                { id: "normal", label: "ก", title: "ขนาดปกติ" },
                { id: "large", label: "ก+", title: "ขนาดใหญ่ (อ่านง่าย)" },
                { id: "xlarge", label: "ก++", title: "ขนาดใหญ่มาก" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                title={opt.title}
                aria-pressed={fontScale === opt.id}
                onClick={() => setFontScale(opt.id)}
                className={cn(
                  "px-2 py-0.5 rounded text-xs font-display font-semibold transition-base",
                  fontScale === opt.id
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "bg-primary-foreground/10 text-primary-foreground/90 hover:bg-primary-foreground/20",
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/88 border-b border-border shadow-sm">
        <div className="container flex h-16 lg:h-20 items-center justify-between gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group min-w-0">
            {settings.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt={settings.siteName}
                className="h-11 w-11 lg:h-14 lg:w-14 rounded-full object-cover bg-secondary shadow-md ring-2 ring-accent/50 shrink-0 transition-transform group-hover:scale-105"
              />
            ) : (
              <div className="relative h-11 w-11 lg:h-14 lg:w-14 rounded-full bg-gradient-primary flex items-center justify-center shadow-md ring-2 ring-accent/60 shrink-0 transition-transform group-hover:scale-105">
                <span className="font-display font-bold text-accent text-lg lg:text-2xl">๒</span>
              </div>
            )}
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base lg:text-lg leading-tight text-foreground truncate">
                {settings.siteName}
              </div>
              <div className="text-[11px] lg:text-xs text-muted-foreground truncate">
                {SITE_INFO.shortAddress}
              </div>
            </div>
          </Link>

          {/* Desktop nav (editable from SettingsAdmin) */}
          <nav className="hidden xl:flex items-center gap-0.5" aria-label="เมนูหลัก">
            {visibleMenuItems.map((item) =>
              item.children && item.children.length > 0 ? (
                <DropdownMenu key={item.id}>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className={cn(
                        "px-3 py-2 text-sm font-medium rounded-lg flex items-center gap-1 transition-base",
                        isActive(item.href)
                          ? "text-primary bg-secondary font-semibold"
                          : "text-foreground hover:text-primary hover:bg-secondary/70",
                      )}
                    >
                      {item.label}
                      <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-[220px] p-1.5 rounded-xl">
                    {item.children.map((child) => (
                      <DropdownMenuItem key={child.href} asChild className="rounded-lg">
                        <Link to={child.href} className="cursor-pointer py-2">
                          {child.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : item.external ? (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 text-sm font-medium rounded-lg text-foreground hover:text-primary hover:bg-secondary/70 transition-base inline-flex items-center gap-1"
                >
                  {item.label}
                  <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                </a>
              ) : (
                <Link
                  key={item.id}
                  to={item.href}
                  className={cn(
                    "px-3 py-2 text-sm font-medium rounded-lg transition-base",
                    isActive(item.href)
                      ? "text-primary bg-secondary font-semibold"
                      : "text-foreground hover:text-primary hover:bg-secondary/70",
                  )}
                >
                  {item.label}
                </Link>
              ),
            )}
          </nav>

          {/* Actions + Mobile menu */}
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="ค้นหาข้อมูล"
              onClick={() => setSearchOpen(true)}
              className="gap-1.5 rounded-full border-border/80 bg-card hover:bg-secondary px-3"
            >
              <Search className="h-4 w-4 text-primary" />
              <span className="hidden sm:inline text-muted-foreground">ค้นหา</span>
            </Button>

            <Button
              asChild
              size="sm"
              variant="royal"
              className="hidden md:inline-flex rounded-full px-4"
            >
              <Link to={user && isAdmin ? "/admin" : "/auth"}>
                {user && isAdmin ? <ShieldCheck className="h-4 w-4" /> : <LogIn className="h-4 w-4" />}
                {user && isAdmin ? "แผงจัดการ" : "เข้าสู่ระบบ"}
              </Link>
            </Button>

            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild className="xl:hidden">
                <Button variant="ghost" size="icon" aria-label="เปิดเมนู">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[88vw] max-w-sm p-0">
                <SheetHeader className="px-6 py-4 border-b border-border bg-gradient-primary text-primary-foreground">
                  <SheetTitle className="text-primary-foreground text-left font-display">
                    เมนูหลัก · {settings.siteName}
                  </SheetTitle>
                </SheetHeader>
                <div className="overflow-y-auto h-[calc(100vh-80px)] px-2 py-2">
                  <Accordion type="multiple" className="w-full">
                    {visibleMenuItems.map((item) =>
                      item.children && item.children.length > 0 ? (
                        <AccordionItem
                          key={item.id}
                          value={item.id}
                          className="border-border"
                        >
                          <AccordionTrigger className="px-4 py-3.5 text-base font-medium hover:no-underline">
                            {item.label}
                          </AccordionTrigger>
                          <AccordionContent className="pb-2">
                            <ul className="space-y-1 pl-4">
                              {item.children.map((child) => (
                                <li key={child.href}>
                                  <Link
                                    to={child.href}
                                    onClick={() => setOpen(false)}
                                    className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg transition-base"
                                  >
                                    {child.label}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </AccordionContent>
                        </AccordionItem>
                      ) : item.external ? (
                        <a
                          key={item.id}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setOpen(false)}
                          className="flex items-center justify-between px-4 py-3.5 text-base font-medium border-b border-border hover:bg-secondary transition-base"
                        >
                          <span>{item.label}</span>
                          <ExternalLink className="h-4 w-4 text-muted-foreground" />
                        </a>
                      ) : (
                        <Link
                          key={item.id}
                          to={item.href}
                          onClick={() => setOpen(false)}
                          className="block px-4 py-3.5 text-base font-medium border-b border-border hover:bg-secondary transition-base"
                        >
                          {item.label}
                        </Link>
                      ),
                    )}
                  </Accordion>

                  <div className="px-4 py-4 mt-2 space-y-2">
                    <Button asChild variant="royal" className="w-full">
                      <Link
                        to={user && isAdmin ? "/admin" : "/auth"}
                        onClick={() => setOpen(false)}
                      >
                        {user && isAdmin ? (
                          <ShieldCheck className="h-4 w-4" />
                        ) : (
                          <LogIn className="h-4 w-4" />
                        )}
                        {user && isAdmin ? "แผงจัดการแอดมิน" : "เข้าสู่ระบบ"}
                      </Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
};
