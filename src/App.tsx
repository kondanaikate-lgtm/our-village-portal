import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { AccessibilityProvider } from "@/contexts/AccessibilityContext";
import { ThemeConfigProvider } from "@/contexts/ThemeConfigContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { VisitorTracker } from "@/components/analytics/VisitorTracker";
import Index from "./pages/Index.tsx";

// Lazy-loaded public sub-pages
const NotFound = lazy(() => import("./pages/NotFound.tsx"));
const Auth = lazy(() => import("./pages/Auth.tsx"));
const News = lazy(() => import("./pages/News.tsx"));
const NewsDetail = lazy(() => import("./pages/NewsDetail.tsx"));
const PersonnelPage = lazy(() => import("./pages/PersonnelPage.tsx"));
const Faq = lazy(() => import("./pages/Faq.tsx"));
const Complaints = lazy(() => import("./pages/Complaints.tsx"));
const PublicDocuments = lazy(() => import("./pages/PublicDocuments.tsx"));
const Otop = lazy(() => import("./pages/Otop.tsx"));
const Gallery = lazy(() => import("./pages/Gallery.tsx"));
const Events = lazy(() => import("./pages/Events.tsx"));
const VillageInfoPage = lazy(() => import("./pages/VillageInfoPage.tsx"));
const Contact = lazy(() => import("./pages/Contact.tsx"));
const ItaPage = lazy(() => import("./pages/ItaPage.tsx"));
const PolicyPage = lazy(() => import("./pages/PolicyPage.tsx"));
const ManualPage = lazy(() => import("./pages/ManualPage.tsx"));
const InfoCenterPage = lazy(() => import("./pages/InfoCenterPage.tsx"));

// Lazy-loaded Admin layout & pages (keeps Tiptap + Recharts out of public bundle)
const AdminLayout = lazy(() =>
  import("@/components/admin/AdminLayout").then((m) => ({ default: m.AdminLayout })),
);
const Dashboard = lazy(() => import("./pages/admin/Dashboard.tsx"));
const NewsAdmin = lazy(() => import("./pages/admin/NewsAdmin.tsx"));
const PersonnelAdmin = lazy(() => import("./pages/admin/PersonnelAdmin.tsx"));
const BannersAdmin = lazy(() => import("./pages/admin/BannersAdmin.tsx"));
const OtopAdmin = lazy(() => import("./pages/admin/OtopAdmin.tsx"));
const DocumentsAdmin = lazy(() => import("./pages/admin/DocumentsAdmin.tsx"));
const ComplaintsAdmin = lazy(() => import("./pages/admin/ComplaintsAdmin.tsx"));
const FaqsAdmin = lazy(() => import("./pages/admin/FaqsAdmin.tsx"));
const GalleryAdmin = lazy(() => import("./pages/admin/GalleryAdmin.tsx"));
const EventsAdmin = lazy(() => import("./pages/admin/EventsAdmin.tsx"));
const SettingsAdmin = lazy(() => import("./pages/admin/SettingsAdmin.tsx"));
const AuditLogsAdmin = lazy(() => import("./pages/admin/AuditLogsAdmin.tsx"));
const ItaIndicatorsAdmin = lazy(() => import("./pages/admin/ItaIndicatorsAdmin.tsx"));

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
    <Loader2 className="h-7 w-7 animate-spin text-primary" />
    <span className="text-sm font-medium">กำลังโหลดหน้า...</span>
  </div>
);

const wrapAdmin = (el: JSX.Element) => (
  <ProtectedRoute requireAdmin>
    <Suspense fallback={<RouteFallback />}>
      <AdminLayout>{el}</AdminLayout>
    </Suspense>
  </ProtectedRoute>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AccessibilityProvider>
      <ThemeConfigProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <VisitorTracker />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />

                  {/* Public pages */}
                  <Route path="/news" element={<News />} />
                  <Route path="/news/:slug" element={<NewsDetail />} />
                  <Route path="/about/personnel" element={<PersonnelPage />} />
                  <Route path="/about/history" element={<VillageInfoPage />} />
                  <Route path="/about/vision" element={<VillageInfoPage />} />
                  <Route path="/about/structure" element={<VillageInfoPage />} />
                  <Route path="/about/authority" element={<VillageInfoPage />} />
                  <Route path="/transparency" element={<VillageInfoPage />} />
                  <Route path="/transparency/plans" element={<VillageInfoPage />} />
                  <Route path="/transparency/budget" element={<VillageInfoPage />} />
                  <Route path="/transparency/reports" element={<VillageInfoPage />} />
                  <Route path="/ita" element={<ItaPage />} />
                  <Route path="/info-center" element={<InfoCenterPage />} />
                  <Route path="/policy" element={<PolicyPage />} />
                  <Route path="/manual" element={<ManualPage />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/faq" element={<Faq />} />
                  <Route path="/complaints" element={<Complaints />} />
                  <Route path="/services/documents" element={<PublicDocuments />} />
                  <Route path="/services/otop" element={<Otop />} />
                  <Route path="/gallery" element={<Gallery />} />
                  <Route path="/events" element={<Events />} />

                  {/* Admin */}
                  <Route path="/admin" element={wrapAdmin(<Dashboard />)} />
                  <Route path="/admin/news" element={wrapAdmin(<NewsAdmin />)} />
                  <Route path="/admin/personnel" element={wrapAdmin(<PersonnelAdmin />)} />
                  <Route path="/admin/banners" element={wrapAdmin(<BannersAdmin />)} />
                  <Route path="/admin/otop" element={wrapAdmin(<OtopAdmin />)} />
                  <Route path="/admin/documents" element={wrapAdmin(<DocumentsAdmin />)} />
                  <Route path="/admin/complaints" element={wrapAdmin(<ComplaintsAdmin />)} />
                  <Route path="/admin/faqs" element={wrapAdmin(<FaqsAdmin />)} />
                  <Route path="/admin/gallery" element={wrapAdmin(<GalleryAdmin />)} />
                  <Route path="/admin/events" element={wrapAdmin(<EventsAdmin />)} />
                  <Route path="/admin/settings" element={wrapAdmin(<SettingsAdmin />)} />
                  <Route path="/admin/audit-logs" element={wrapAdmin(<AuditLogsAdmin />)} />
                  <Route path="/admin/ita-indicators" element={wrapAdmin(<ItaIndicatorsAdmin />)} />

                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeConfigProvider>
    </AccessibilityProvider>
  </QueryClientProvider>
);

export default App;
