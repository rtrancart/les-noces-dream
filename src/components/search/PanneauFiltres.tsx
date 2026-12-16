import { useEffect, useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import LocationPicker, { type CitySearchData } from "@/components/LocationPicker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import {
  BUDGETS,
  FILTRES_INITIAUX,
  RAYONS,
  SEUIL_FILTRE_VISIBLE,
  budgetVisible,
  champVisible,
  noteVisible,
  optionDisponible,
  versParametresRpc,
  type ChampFiltreDef,
  type EtatFiltres,
} from "@/lib/filtresPrestataires";

export interface OptionCompte {
  champ: string;
  option: string;
  label: string;
  type_champ: string;
  filtre_rapide: boolean;
  ordre_affichage: number;
  nb: number;
  nb_champ: number;
}

export function metaCompte(comptes: OptionCompte[], champ: "__budget" | "__note"): number {
  return comptes.find((c) => c.champ === champ)?.nb_champ ?? 0;
}

/** Champs propres à la catégorie réellement affichés (seuil de 5 fiches). */
export function champsVisibles(comptes: OptionCompte[]): ChampFiltreDef[] {
  const parCle = new Map<string, OptionCompte>();
  for (const c of comptes) {
    if (c.champ.startsWith("__")) continue;
    if (!parCle.has(c.champ)) parCle.set(c.champ, c);
  }
  return [...parCle.values()]
    .filter((c) => champVisible(c.nb_champ))
    .map((c) => ({
      cle: c.champ,
      label: c.label,
      type_champ: c.type_champ,
      options_liste: null,
      filtre_rapide: c.filtre_rapide,
      ordre_affichage: c.ordre_affichage,
    }))
    .sort((a, b) => a.ordre_affichage - b.ordre_affichage);
}

function Chip({
  actif,
  desactive,
  onClick,
  children,
  compte,
}: {
  actif: boolean;
  desactive?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  compte?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desactive}
      aria-pressed={actif}
      className={cn(
        "inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-4 py-2 font-sans text-sm transition-colors",
        actif
          ? "border-or-riche bg-or-riche text-white"
          : "border-border bg-card text-foreground hover:border-or-riche",
        desactive && "cursor-not-allowed opacity-40 hover:border-border",
      )}
    >
      {children}
      {compte !== undefined && (
        <span className={cn("text-xs", actif ? "text-white/80" : "text-muted-foreground")}>
          {compte}
        </span>
      )}
    </button>
  );
}

export default function PanneauFiltres({
  open,
  onOpenChange,
  etat,
  onAppliquer,
  categorieMereId,
  categorieFilleId,
  categorieNom,
  comptes,
  compter,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  etat: EtatFiltres;
  onAppliquer: (etat: EtatFiltres) => void;
  categorieMereId: string;
  categorieFilleId: string | null;
  /** Nom de la catégorie au pluriel, pour « Voir N photographes ». */
  categorieNom: string;
  comptes: OptionCompte[];
  /**
   * Calcul du nombre de résultats propre à la page (/recherche garde son
   * filtrage catégorie + lieu). Par défaut : total renvoyé par la base.
   */
  compter?: (brouillon: EtatFiltres) => Promise<number>;
}) {
  const isMobile = useIsMobile();
  const [brouillon, setBrouillon] = useState<EtatFiltres>(etat);
  const [nbResultats, setNbResultats] = useState<number | null>(null);
  const minuteur = useRef<ReturnType<typeof setTimeout>>();
  const compterRef = useRef(compter);
  compterRef.current = compter;

  // Le panneau travaille sur une copie : rien n'est appliqué avant le bouton.
  useEffect(() => {
    if (open) setBrouillon(etat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Compteur en direct dans le pied collant.
  useEffect(() => {
    if (!open) return;
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(async () => {
      if (compterRef.current) {
        try {
          setNbResultats(await compterRef.current(brouillon));
        } catch {
          setNbResultats(null);
        }
        return;
      }
      const { data, error } = await supabase.rpc("filtrer_prestataires", {
        p_categorie_mere: categorieMereId,
        p_categorie_fille: categorieFilleId,
        p_limite: 1,
        p_decalage: 0,
        ...versParametresRpc(brouillon),
      });
      if (!error) setNbResultats(data?.[0]?.nb_total ?? 0);
    }, 350);
    return () => clearTimeout(minuteur.current);
  }, [brouillon, open, categorieMereId, categorieFilleId]);

  const champs = useMemo(() => champsVisibles(comptes), [comptes]);
  const nbAvecPrix = metaCompte(comptes, "__budget");
  const nbAvecNote = metaCompte(comptes, "__note");

  const optionsDe = (cle: string) => comptes.filter((c) => c.champ === cle);

  const toggleOption = (cle: string, option: string) => {
    setBrouillon((b) => {
      const actuelles = Array.isArray(b.champs[cle]) ? (b.champs[cle] as string[]) : [];
      const suivantes = actuelles.includes(option)
        ? actuelles.filter((o) => o !== option)
        : [...actuelles, option];
      const champs = { ...b.champs };
      if (suivantes.length) champs[cle] = suivantes;
      else delete champs[cle];
      return { ...b, champs };
    });
  };

  const contenu = (
    <div className="space-y-7 px-5 py-5">
      {/* Lieu */}
      <section>
        <h3 className="mb-3 font-sans text-sm font-semibold text-foreground">Lieu</h3>
        <div className="rounded-lg border border-border bg-card px-3 py-3">
          <LocationPicker
            value={brouillon.zones}
            onChange={(zones) => setBrouillon((b) => ({ ...b, zones }))}
            citySearch={brouillon.ville as CitySearchData | null}
            onCitySearchChange={(ville) => setBrouillon((b) => ({ ...b, ville }))}
            placeholder="Ville, région ou département"
          />
        </div>
        {brouillon.ville && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-sans text-xs text-muted-foreground">Rayon :</span>
            {RAYONS.map((r) => (
              <Chip
                key={r}
                actif={brouillon.ville?.radius === r}
                onClick={() =>
                  setBrouillon((b) => (b.ville ? { ...b, ville: { ...b.ville, radius: r } } : b))
                }
              >
                {r} km
              </Chip>
            ))}
            <Chip
              actif={false}
              onClick={() => setBrouillon((b) => ({ ...b, ville: null, zones: [] }))}
            >
              France entière
            </Chip>
          </div>
        )}
      </section>

      {/* Budget */}
      {budgetVisible(nbAvecPrix) && (
        <section>
          <h3 className="mb-3 font-sans text-sm font-semibold text-foreground">Budget</h3>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <Chip
                key={b.id}
                actif={brouillon.budget === b.id}
                onClick={() =>
                  setBrouillon((courant) => ({
                    ...courant,
                    budget: courant.budget === b.id ? null : b.id,
                  }))
                }
              >
                {b.label}
              </Chip>
            ))}
          </div>
        </section>
      )}

      {/* Note */}
      {noteVisible(nbAvecNote) && (
        <section>
          <h3 className="mb-3 font-sans text-sm font-semibold text-foreground">Note des mariés</h3>
          <div className="flex flex-wrap gap-2">
            {[4, 4.5].map((n) => (
              <Chip
                key={n}
                actif={brouillon.noteMin === n}
                onClick={() =>
                  setBrouillon((b) => ({ ...b, noteMin: b.noteMin === n ? null : n }))
                }
              >
                {String(n).replace(".", ",")} et +
              </Chip>
            ))}
          </div>
          <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3">
            <Checkbox
              checked={brouillon.avecAvis}
              onCheckedChange={(v) => setBrouillon((b) => ({ ...b, avecAvis: v === true }))}
            />
            <span className="font-sans text-sm text-foreground">Avec avis uniquement</span>
          </label>
        </section>
      )}

      {/* Champs propres à la catégorie */}
      {champs.length > 0 && (
        <section className="-mx-5 bg-[#FAF8F5] px-5 py-5">
          <p className="mb-1 font-sans text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Spécifique à la catégorie
          </p>
          <p className="mb-4 font-serif text-lg text-foreground">{categorieNom}</p>
          <div className="space-y-5">
            {champs.map((champ) => (
              <div key={champ.cle}>
                {champ.type_champ === "booleen" ? (
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
                    <Checkbox
                      checked={brouillon.champs[champ.cle] === true}
                      onCheckedChange={(v) =>
                        setBrouillon((b) => {
                          const champs = { ...b.champs };
                          if (v === true) champs[champ.cle] = true;
                          else delete champs[champ.cle];
                          return { ...b, champs };
                        })
                      }
                    />
                    <span className="font-sans text-sm text-foreground">{champ.label}</span>
                    <span className="ml-auto font-sans text-xs text-muted-foreground">
                      {optionsDe(champ.cle)[0]?.nb ?? 0}
                    </span>
                  </label>
                ) : (
                  <>
                    <h4 className="mb-2 font-sans text-sm font-medium text-foreground">
                      {champ.label}
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {optionsDe(champ.cle).map((o) => {
                        const actuelles = brouillon.champs[champ.cle];
                        const actif = Array.isArray(actuelles) && actuelles.includes(o.option);
                        return (
                          <Chip
                            key={o.option}
                            actif={actif}
                            desactive={!actif && !optionDisponible(o.nb)}
                            compte={o.nb}
                            onClick={() => toggleOption(champ.cle, o.option)}
                          >
                            {o.option}
                          </Chip>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {champs.length === 0 && !budgetVisible(nbAvecPrix) && !noteVisible(nbAvecNote) && (
        <p className="font-sans text-sm text-muted-foreground">
          Les filtres de prix, de note et de style apparaîtront ici dès qu'au moins{" "}
          {SEUIL_FILTRE_VISIBLE} fiches de cette catégorie les auront renseignés.
        </p>
      )}
    </div>
  );

  const pied = (
    <div className="flex items-center gap-3 border-t border-border bg-card px-5 py-4">
      <button
        type="button"
        onClick={() => setBrouillon(FILTRES_INITIAUX)}
        className="min-h-[44px] font-sans text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
      >
        Tout effacer
      </button>
      <Button
        className="min-h-[44px] flex-1"
        onClick={() => {
          onAppliquer(brouillon);
          onOpenChange(false);
        }}
      >
        <Check size={16} className="mr-2" />
        Voir {nbResultats ?? "…"} {categorieNom}
      </Button>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="flex h-[92vh] flex-col">
          <DrawerHeader className="flex flex-row items-center justify-between border-b border-border">
            <DrawerTitle className="font-serif text-xl">Filtres</DrawerTitle>
            <button
              type="button"
              aria-label="Fermer les filtres"
              onClick={() => onOpenChange(false)}
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-secondary/60"
            >
              <X size={20} />
            </button>
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto overscroll-contain">{contenu}</div>
          {pied}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-[440px] flex-col p-0 sm:max-w-[440px]">
        <SheetHeader className="border-b border-border px-5 py-4">
          <SheetTitle className="font-serif text-xl">Filtres</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto overscroll-contain">{contenu}</div>
        {pied}
      </SheetContent>
    </Sheet>
  );
}
