import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useEmblaCarousel from "embla-carousel-react";
import { BadgeCheck, ChevronLeft, ChevronRight, MapPin, Star, Zap } from "lucide-react";
import FavoriButton from "@/components/favoris/FavoriButton";
import FicheDevisDialog from "@/components/fiche/FicheDevisDialog";
import { getImageUrl } from "@/lib/images";
import { regionNomToSlug } from "@/lib/regions";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import type { ChampFiltreDef } from "@/lib/filtresPrestataires";

/** Sous-ensemble des colonnes renvoyées par la RPC `filtrer_prestataires`. */
export interface PrestataireResultat {
  id: string;
  nom_commercial: string;
  slug: string;
  description_courte: string | null;
  ville: string | null;
  code_postal: string | null;
  region: string | null;
  photo_principale_url: string | null;
  urls_galerie: string[] | null;
  note_moyenne: number | null;
  nombre_avis: number | null;
  prix_depart: number | null;
  est_premium: boolean | null;
  est_verifie: boolean | null;
  latitude: number | null;
  longitude: number | null;
  champs_specifiques: Record<string, unknown> | null;
  taux_reponse: number | null;
  taux_reponse_nb_demandes_90j: number | null;
  distance_km: number | null;
}

export function formatPrix(prix: number | null): string | null {
  if (!prix) return null;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(prix);
}

/** « (75) » à partir du code postal, y compris outre-mer. */
export function departementDe(codePostal: string | null): string | null {
  if (!codePostal) return null;
  const cp = codePostal.trim();
  if (!/^\d{5}$/.test(cp)) return null;
  return cp.startsWith("97") || cp.startsWith("98") ? cp.slice(0, 3) : cp.slice(0, 2);
}

/** 2 à 4 tags : champs « filtre rapide » d'abord, puis booléens vrais. */
export function tagsDe(
  prestataire: Pick<PrestataireResultat, "champs_specifiques">,
  defs: ChampFiltreDef[],
): string[] {
  const champs = prestataire.champs_specifiques ?? {};
  const ordonnes = [
    ...defs.filter((d) => d.filtre_rapide),
    ...defs.filter((d) => !d.filtre_rapide && d.type_champ === "booleen"),
  ];
  const tags: string[] = [];
  for (const def of ordonnes) {
    const valeur = champs[def.cle];
    if (Array.isArray(valeur)) tags.push(...valeur.map((v) => String(v)));
    else if (typeof valeur === "string" && valeur) tags.push(valeur);
    else if (valeur === true) tags.push(def.label);
  }
  return [...new Set(tags)].filter(Boolean).slice(0, 4);
}

export function estTresReactif(
  prestataire: Pick<PrestataireResultat, "taux_reponse" | "taux_reponse_nb_demandes_90j">,
): boolean {
  return (
    prestataire.taux_reponse != null &&
    Number(prestataire.taux_reponse) >= 90 &&
    (prestataire.taux_reponse_nb_demandes_90j ?? 0) >= 3
  );
}

export default function CartePrestataire({
  prestataire,
  categorieLabel,
  champsPourTags = [],
  prioritaire = false,
  compact = false,
  onSurvol,
}: {
  prestataire: PrestataireResultat;
  categorieLabel?: string | null;
  champsPourTags?: ChampFiltreDef[];
  /** Première card : image chargée immédiatement, les autres en lazy. */
  prioritaire?: boolean;
  /** Version carte : pas de description ni de bouton devis. */
  compact?: boolean;
  onSurvol?: (id: string | null) => void;
}) {
  const navigate = useNavigate();
  const [devisOuvert, setDevisOuvert] = useState(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: "start" });
  const [indexPhoto, setIndexPhoto] = useState(0);

  const photos = useMemo(
    () =>
      [...new Set([prestataire.photo_principale_url, ...(prestataire.urls_galerie ?? [])])].filter(
        (u): u is string => !!u,
      ),
    [prestataire.photo_principale_url, prestataire.urls_galerie],
  );

  const surSelection = useCallback(() => {
    if (emblaApi) setIndexPhoto(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", surSelection);
    surSelection();
    return () => {
      emblaApi.off("select", surSelection);
    };
  }, [emblaApi, surSelection]);

  const nbAvis = prestataire.nombre_avis ?? 0;
  const aDesAvis = nbAvis > 0 && prestataire.note_moyenne != null && prestataire.note_moyenne > 0;
  const prix = formatPrix(prestataire.prix_depart);
  const dept = departementDe(prestataire.code_postal);
  const tags = tagsDe(prestataire, champsPourTags);
  const reactif = estTresReactif(prestataire);
  const regionSlug = prestataire.region ? regionNomToSlug(prestataire.region) : null;
  const distance = prestataire.distance_km;

  const altPhoto = [
    prestataire.nom_commercial,
    categorieLabel ? `${categorieLabel}${prestataire.ville ? ` à ${prestataire.ville}` : ""}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const ouvrirFiche = () => {
    trackEvent("select_item", { item_id: prestataire.id, item_name: prestataire.nom_commercial });
    navigate(`/prestataire/${prestataire.slug}`);
  };

  return (
    <article
      className="group relative flex h-full flex-col rounded-xl bg-card transition-shadow duration-300 hover:shadow-elevated"
      onMouseEnter={() => onSurvol?.(prestataire.id)}
      onMouseLeave={() => onSurvol?.(null)}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-secondary/30">
        {photos.length ? (
          <div className="h-full overflow-hidden" ref={emblaRef}>
            <div className="flex h-full">
              {photos.map((url, i) => (
                <div key={url} className="relative h-full min-w-0 flex-[0_0_100%]">
                  <img
                    src={getImageUrl(url, "cover")}
                    alt={i === 0 ? altPhoto : `${altPhoto} — photo ${i + 1}`}
                    className="h-full w-full object-cover"
                    loading={prioritaire && i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    {...(prioritaire && i === 0 ? ({ fetchpriority: "high" } as const) : {})}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <svg
              className="h-16 w-16 text-muted-foreground/30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <path d="m3 16 5-5c.928-.893 2.072-.893 3 0l5 5" />
              <path d="m14 14 1-1c.928-.893 2.072-.893 3 0l3 3" />
              <circle cx="8.5" cy="8.5" r="1.5" />
            </svg>
          </div>
        )}

        {photos.length > 1 && (
          <>
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-foreground/70 px-2.5 py-1 font-sans text-[11px] font-medium text-background">
              {indexPhoto + 1} / {photos.length}
            </span>
            <button
              type="button"
              aria-label="Photo précédente"
              onClick={(e) => {
                e.stopPropagation();
                emblaApi?.scrollPrev();
              }}
              className="absolute left-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-soft transition-opacity hover:bg-card md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Photo suivante"
              onClick={(e) => {
                e.stopPropagation();
                emblaApi?.scrollNext();
              }}
              className="absolute right-2 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-soft transition-opacity hover:bg-card md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}

        {prestataire.est_verifie && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-card px-3 py-1 font-sans text-xs font-semibold text-or-riche shadow-soft">
            <BadgeCheck size={13} />
            Vérifié
          </span>
        )}
        <FavoriButton prestataireId={prestataire.id} className="absolute right-3 top-3 z-10" />
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <h3 className="font-sans text-base font-semibold text-foreground transition-colors group-hover:text-primary">
            {prestataire.nom_commercial}
          </h3>
          {aDesAvis ? (
            <span className="flex items-center gap-1 font-sans text-sm text-foreground">
              <Star className="fill-primary text-primary" size={13} />
              {prestataire.note_moyenne!.toFixed(1).replace(".", ",")}
              <span className="text-xs text-muted-foreground">({nbAvis})</span>
            </span>
          ) : (
            <span className="rounded-full border border-border px-2 py-0.5 font-sans text-[11px] text-muted-foreground">
              Nouveau
            </span>
          )}
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-muted-foreground">
          <MapPin size={12} className="shrink-0" />
          <span className="font-sans text-xs">
            {prestataire.ville}
            {dept ? ` (${dept})` : ""}
          </span>
          {prestataire.region && (
            <>
              <span aria-hidden="true">·</span>
              {regionSlug ? (
                <Link
                  to={`/mariage/${regionSlug}`}
                  className="relative z-10 font-sans text-xs hover:text-or-riche hover:underline"
                >
                  {prestataire.region}
                </Link>
              ) : (
                <span className="font-sans text-xs">{prestataire.region}</span>
              )}
            </>
          )}
          {distance != null && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-sans text-xs">à {Math.round(distance)} km</span>
            </>
          )}
        </div>

        {!compact && tags.length > 0 && (
          <ul className="mb-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full bg-secondary/60 px-2.5 py-1 font-sans text-[11px] text-foreground"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          {prix ? (
            <span className="font-sans text-sm text-muted-foreground">
              Dès <span className="text-base font-semibold text-foreground">{prix}</span>
            </span>
          ) : (
            <span />
          )}
          {reactif && (
            <span className="flex items-center gap-1 font-sans text-[11px] font-medium text-or-riche">
              <Zap size={12} />
              Très réactif
            </span>
          )}
        </div>

        {!compact && (
          <button
            type="button"
            onClick={() => setDevisOuvert(true)}
            className={cn(
              "relative z-10 mt-3 flex min-h-[44px] w-full items-center justify-center rounded-lg border border-primary",
              "px-4 font-sans text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-primary-foreground",
            )}
          >
            Demander un devis
          </button>
        )}
      </div>

      {/* Couvre la card : un clic ailleurs que sur un contrôle ouvre la fiche. */}
      <button
        type="button"
        aria-label={`Voir la fiche de ${prestataire.nom_commercial}`}
        onClick={ouvrirFiche}
        className="absolute inset-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
      />

      <FicheDevisDialog
        open={devisOuvert}
        onOpenChange={setDevisOuvert}
        prestataireId={prestataire.id}
        prestataireName={prestataire.nom_commercial}
        source="liste_resultats"
      />
    </article>
  );
}
