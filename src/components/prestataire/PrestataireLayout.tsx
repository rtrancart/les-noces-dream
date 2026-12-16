import { useState, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Menu } from "lucide-react";
import { PrestataireSidebar, mainItems } from "./PrestataireSidebar";
import { ProviderInfoBanner } from "./ProviderInfoBanner";
import { ChartePendingBanner } from "./ChartePendingBanner";
import { WelcomeBanner } from "./WelcomeBanner";
import { CguRequiseDialog } from "./CguRequiseDialog";
import { EssaiGratuitBanner } from "./EssaiGratuitBanner";
import Header from "@/components/layout/Header";
import { PrestataireProvider, useSharedPrestataire } from "@/contexts/PrestataireContext";
import { useIsMobile } from "@/hooks/use-mobile";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";

function PrestataireLayoutInner() {
  const { prestataire, loading } = useSharedPrestataire();
  const isMobile = useIsMobile();
  const [sheetOpen, setSheetOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (!prestataire?.id) return;
    const key = `ln_derniere_connexion_${prestataire.id}`;
    const today = new Date().toISOString().slice(0, 10);
    if (typeof window !== "undefined" && window.localStorage.getItem(key) === today) {
      return;
    }
    Promise.resolve(supabase.rpc("marquer_derniere_connexion", { p_prestataire_id: prestataire.id }))
      .then(() => {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(key, today);
        }
      })
      .catch(() => {
        // silencieux : ne bloque jamais l'accès à l'espace pro
      });
  }, [prestataire?.id]);

  const currentItem = mainItems.find((item) =>
    item.url === "/espace-pro"
      ? location.pathname === "/espace-pro"
      : location.pathname.startsWith(item.url)
  );
  const pageTitle = currentItem?.title ?? "Espace pro";

  return (
    <>
      <SeoHead
        title={`${pageTitle} | LesNoces.net`}
        description="Espace prestataire LesNoces.net — accès réservé."
        canonicalUrl="/espace-pro"
        noindex
      />
      <Header />
      <CguRequiseDialog />
      <div className="pt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-8">
          {/* Provider Info Banner */}
          {!loading && prestataire && (
            <div className="mb-4 md:mb-6 space-y-3">
              <ChartePendingBanner />
              <WelcomeBanner />
              <EssaiGratuitBanner />
              <ProviderInfoBanner prestataire={prestataire} />
            </div>
          )}

          {/* Mobile: sticky burger bar */}
          {isMobile && (
            <div className="sticky top-20 z-30 bg-background border-b border-border -mx-4 px-4 py-2 mb-4 flex items-center gap-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSheetOpen(true)}
                className="shrink-0"
              >
                <Menu className="h-5 w-5" />
              </Button>
              <span className="font-sans font-medium text-sm text-foreground">
                {pageTitle}
              </span>
            </div>
          )}

          {/* Mobile Sheet */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetContent side="left" className="w-72 p-4">
              <SheetHeader className="mb-4">
                <SheetTitle className="font-serif text-lg">Navigation</SheetTitle>
              </SheetHeader>
              <PrestataireSidebar onNavigate={() => setSheetOpen(false)} />
            </SheetContent>
          </Sheet>

          {/* Desktop: grid layout */}
          {!isMobile ? (
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 lg:gap-8">
              <div className="lg:col-span-1">
                <PrestataireSidebar />
              </div>
              <main className="lg:col-span-3 min-w-0">
                <Outlet />
              </main>
            </div>
          ) : (
            <main className="min-w-0">
              <Outlet />
            </main>
          )}
        </div>
      </div>
    </>
  );
}

export default function PrestataireLayout() {
  return (
    <PrestataireProvider>
      <PrestataireLayoutInner />
    </PrestataireProvider>
  );
}
