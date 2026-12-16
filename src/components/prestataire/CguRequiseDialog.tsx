import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { CGU_VERSION } from "@/lib/cgu";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * Fenêtre bloquante de l'espace pro : tant que le prestataire n'a pas accepté
 * les CGU (condition d'usage du compte), il ne peut ni la fermer ni utiliser
 * son espace. La Charte Qualité, elle, reste non bloquante.
 */
export function CguRequiseDialog() {
  const { user, profile, isPrestataire, refreshProfile, signOut } = useAuth();
  const [accepte, setAccepte] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  if (!user || !profile || !isPrestataire || profile.cgu_acceptees_le) return null;

  const accepter = async () => {
    if (!accepte) return;
    setEnvoi(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .update({ cgu_acceptees_le: new Date().toISOString(), cgu_version_acceptee: CGU_VERSION })
        .eq("id", user.id)
        .select("id");
      if (error) throw error;
      if (!data || data.length === 0) throw new Error("Enregistrement refusé");
      await refreshProfile();
    } catch {
      toast.error("Votre acceptation n'a pas pu être enregistrée. Merci de réessayer.");
    } finally {
      setEnvoi(false);
    }
  };

  return (
    <AlertDialog open>
      <AlertDialogContent onEscapeKeyDown={(e) => e.preventDefault()} className="max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-serif text-2xl">
            Conditions Générales d'Utilisation
          </AlertDialogTitle>
          <AlertDialogDescription className="font-sans">
            Pour continuer à utiliser votre espace prestataire, merci d'accepter les
            Conditions Générales d'Utilisation de LesNoces.net.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <label className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={accepte}
            onChange={(e) => setAccepte(e.target.checked)}
            className="mt-1 h-4 w-4 accent-primary"
          />
          <span className="font-sans text-muted-foreground">
            J'ai lu et j'accepte les{" "}
            <a href="/cgu" target="_blank" rel="noopener" className="text-primary underline">
              Conditions Générales d'Utilisation
            </a>
            .
          </span>
        </label>

        <AlertDialogFooter className="gap-2 sm:gap-2">
          <Button variant="ghost" onClick={() => void signOut()} disabled={envoi}>
            Se déconnecter
          </Button>
          <Button onClick={accepter} disabled={!accepte || envoi}>
            {envoi && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Accepter et continuer
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
