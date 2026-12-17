import { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FestivalAmbientOverlay } from "./FestivalDecor";
import { AnnouncementTicker } from "./AnnouncementTicker";
import { FloatingQuickTools } from "./FloatingQuickTools";
import { PwaInstallBanner } from "./PwaInstallBanner";

interface SiteLayoutProps {
  children: ReactNode;
}

export const SiteLayout = ({ children }: SiteLayoutProps) => {
  return (
    <div className="min-h-screen flex flex-col bg-background relative">
      <FestivalAmbientOverlay />
      <SiteHeader />
      <AnnouncementTicker />
      <main className="flex-1 relative z-10">{children}</main>
      <SiteFooter />
      <FloatingQuickTools />
      <PwaInstallBanner />
    </div>
  );
};
