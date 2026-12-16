import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { List, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import CartePrestataire, { type PrestataireResultat } from "@/components/search/CartePrestataire";
import CarteResultats from "@/components/search/CarteResultats";
import PanneauFiltres, {
  champsVisibles,
  metaCompte,
  type OptionCompte,
} from "@/components/search/PanneauFiltres";
import LocationPicker from "@/components/LocationPicker";
import { resolveZoneSlug, ZoneApiError, type ResolvedZone } from "@/lib/zoneResolver";
import { useZones } from "@/contexts/ZonesContext";
import { usePrerenderStatus } from "@/contexts/PrerenderContext";
import SeoHead from "@/components/SeoHead";
import JsonLd from "@/components/JsonLd";
import CategorieEditorial from "@/components/seo/CategorieEditorial";
import {
  buildCategoryListJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
} from "@/lib/jsonld";
import { trackEvent } from "@/lib/analytics";
import { getCondensedZoneNames } from "@/lib/zonesIntervention";
import {
  FILTRES_INITIAUX,
  LIBELLES_TRI,
  LOT_RESULTATS,
  aDesFiltres,
  elargirRayon,
  ecrireFiltres,
  lireFiltres,
  nbFiltresActifs,
  peutElargirRayon,
  retirerDernierFiltre,
  trisDisponibles,
  versParametresRpc,
  type EtatFiltres,
} from "@/lib/filtresPrestataires";
import {
  injecteNombre,
  metaDescriptionAuto,
  metaTitreAuto,
  singulier,
  sousTitre,
  titreEditorial,
  titreH1,
  titreTypes,
  type ZoneLabel,
} from "@/lib/categorieLabels";

interface FaqItem {
  question: string;
  reponse: string;
}

interface CategorieRow {
  id: string;
  nom: string;
  slug: string;
  parent_id: string | null;
  description_seo: string | null;
  contenu_seo: string | null;
  seo_intro: string | null;
  seo_body: string | null;
  faq: unknown;
  meta_title: string | null;
  meta_description: string | null;
  nom_singulier: string | null;
  genre: string | null;
  updated_at: string;
}

const CATEGORIE_SELECT =
  "id, nom, slug, parent_id, description_seo, contenu_seo, seo_intro, seo_body, faq, meta_title, meta_description, nom_singulier, genre, updated_at";

interface FilleRow {
  id: string;
  nom: string;
  slug: string;
  nb: number;
}

interface ArticleRow {
  slug: string;
  titre: string;
  extrait: string | null;
}

interface RegionRow {
  slug_region: string;
  nom_region: string;
}

type LigneResultat = PrestataireResultat & { nb_total: number };

const SITE_URL =
  typeof window !== "undefined" ? window.location.origin : "https://lesnoces.net";

function parseFaq(value: unknown): FaqItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((v) => {
      const o = (v ?? {}) as Record<string, unknown>;
      const question = typeof o.question === "string" ? o.question.trim() : "";
      const reponse = typeof o.reponse === "string" ? o.reponse.trim() : "";
      return { question, reponse };
    })
    .filter((q) => q.question && q.reponse);
}

/** Correspondance responsive : la carte côte à côte n'existe qu'à partir de 1024 px. */
function useMinWidth(min: number): boolean {
  const [ok, setOk] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(`(min-width:${min}px)`).matches : false,
  );
  useEffect(() => {
    const mq = window.matchMedia(`(min-width:${min}px)`);
    const maj = () => setOk(mq.matches);
    mq.addEventListener("change", maj);
    return () => mq.removeEventListener("change", maj);
  }, [min]);
  return ok;
}

export default function PrestatairesListe() {
  const { slugMere = "", slug2 } = useParams<{ slugMere: string; slug2?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const rayonRoute = Math.max(
    1,
    Math.min(500, parseInt(searchParams.get("rayon") ?? "50", 10) || 50),
  );
  const { bySlug: zoneIndex, loaded: zonesLoaded } = useZones();
  const grandEcran = useMinWidth(1024);

  const [categorieMere, setCategorieMere] = useState<CategorieRow | null>(null);
  const [categorieFille, setCategorieFille] = useState<CategorieRow | null>(null);
  const [zone, setZone] = useState<ResolvedZone | null>(null);
  const [routeLoading, setRouteLoading] = useState(true);
  const [extrasLoading, setExtrasLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [fallbackSlug, setFallbackSlug] = useState<string | null>(null);

  const [nbActifs, setNbActifs] = useState<number | null>(null);
  const [filles, setFilles] = useState<FilleRow[]>([]);
  const [articles, setArticles] = useState<ArticleRow[]>([]);
  const [regions, setRegions] = useState<RegionRow[]>([]);

  const [lots, setLots] = useState(1);
  const [panneauOuvert, setPanneauOuvert] = useState(false);
  const [carteMobileOuverte, setCarteMobileOuverte] = useState(false);
  const [selectionId, setSelectionId] = useState<string | null>(null);
  const [introOuverte, setIntroOuverte] = useState(false);
  const derniereCle = useRef<string | null>(null);

  const etatUrl = useMemo(() => lireFiltres(searchParams), [searchParams]);

  /** La zone portée par la route (/prestataires/cat/paris) sert de lieu par défaut. */
  const etat: EtatFiltres = useMemo(() => {
    if (!zone || etatUrl.ville || etatUrl.zones.length) return etatUrl;
    if (zone.type === "ville" && zone.lat != null && zone.lng != null) {
      return {
        ...etatUrl,
        ville: { lat: zone.lat, lng: zone.lng, radius: rayonRoute, label: zone.label },
      };
    }
    if (zone.zoneValue) return { ...etatUrl, zones: [zone.zoneValue] };
    return etatUrl;
  }, [etatUrl, zone, rayonRoute]);

  const paramsRpc = useMemo(() => versParametresRpc(etat), [etat]);
  const cleFiltres = useMemo(
    () => JSON.stringify([paramsRpc, zone?.slug, fallbackSlug, categorieFille?.id]),
    [paramsRpc, zone?.slug, fallbackSlug, categorieFille?.id],
  );

  useEffect(() => {
    setLots(1);
  }, [cleFiltres]);

  const appliquerFiltres = (prochain: EtatFiltres, evenement?: string) => {
    setSearchParams((courant) => ecrireFiltres(prochain, courant), { replace: false });
    if (evenement) trackEvent(evenement, { nb_filtres: nbFiltresActifs(prochain) });
  };

  /* ───────── Résolution de la route ───────── */
  useEffect(() => {
    if (!zonesLoaded) return;
    let cancelled = false;
    setRouteLoading(true);
    setNotFound(false);
    setCategorieFille(null);
    setZone(null);
    setFallbackSlug(null);

    (async () => {
      const { data: mere } = await supabase
        .from("categories")
        .select(CATEGORIE_SELECT)
        .eq("slug", slugMere)
        .is("parent_id", null)
        .maybeSingle();

      if (cancelled) return;
      if (!mere) {
        setNotFound(true);
        setRouteLoading(false);
        return;
      }
      setCategorieMere(mere as CategorieRow);

      if (slug2) {
        const { data: fille } = await supabase
          .from("categories")
          .select(CATEGORIE_SELECT)
          .eq("slug", slug2)
          .eq("parent_id", mere.id)
          .maybeSingle();
        if (cancelled) return;

        if (fille) {
          setCategorieFille(fille as CategorieRow);
        } else {
          try {
            const resolved = await resolveZoneSlug(slug2, zoneIndex);
            if (cancelled) return;
            if (!resolved) setFallbackSlug(slug2);
            else setZone(resolved);
          } catch (e) {
            if (cancelled) return;
            if (e instanceof ZoneApiError) setFallbackSlug(slug2);
            else {
              setNotFound(true);
              setRouteLoading(false);
              return;
            }
          }
        }
      }

      setRouteLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [slugMere, slug2, zonesLoaded, zoneIndex]);

  /* ───────── Résultats filtrés, paginés en base ───────── */
  const {
    data: lignes,
    isLoading: resultatsLoading,
    isPlaceholderData,
  } = useQuery({
    queryKey: [
      "prestataires-resultats",
      categorieMere?.id,
      categorieFille?.id,
      cleFiltres,
      lots,
    ],
    enabled: !!categorieMere && !routeLoading,
    placeholderData: (precedent) => precedent,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("filtrer_prestataires", {
        p_categorie_mere: categorieMere!.id,
        p_categorie_fille: categorieFille?.id ?? null,
        p_zone_region: zone?.type === "ville" ? (zone.regionZoneValue ?? null) : null,
        p_ville_texte: fallbackSlug ? fallbackSlug.replace(/-/g, " ") : null,
        p_limite: lots * LOT_RESULTATS,
        p_decalage: 0,
        ...paramsRpc,
      });
      if (error) throw error;
      return (data ?? []) as LigneResultat[];
    },
  });

  const resultats = useMemo(() => lignes ?? [], [lignes]);
  const nbTotal = resultats[0]?.nb_total ?? 0;

  /* ───────── Compteurs d'options (seuils de visibilité) ───────── */
  const { data: comptesBruts } = useQuery({
    queryKey: ["prestataires-options", categorieMere?.id, categorieFille?.id, cleFiltres],
    enabled: !!categorieMere && !routeLoading && !fallbackSlug,
    queryFn: async () => {
      // Le comptage ne connaît pas le tri : le paramètre serait rejeté.
      const { p_tri: _tri, ...paramsComptage } = paramsRpc;
      const { data, error } = await supabase.rpc("compter_options_filtres", {
        p_categorie_mere: categorieMere!.id,
        p_categorie_fille: categorieFille?.id ?? null,
        ...paramsComptage,
      });
      if (error) throw error;
      return (data ?? []) as OptionCompte[];
    },
  });
  const comptes = useMemo(() => comptesBruts ?? [], [comptesBruts]);

  /* ───────── Slugs complets pour le JSON-LD (découverte de toutes les fiches) ───────── */
  const { data: slugsTous } = useQuery({
    queryKey: ["prestataires-slugs", categorieMere?.id, categorieFille?.id],
    enabled: !!categorieMere && !routeLoading,
    queryFn: async () => {
      let q = supabase.from("prestataires_public").select("slug, nom_commercial");
      q = categorieFille
        ? q.eq("categorie_fille_id", categorieFille.id)
        : q.eq("categorie_mere_id", categorieMere!.id);
      const { data } = await q.order("slug", { ascending: true }).limit(1000);
      return (data ?? []) as { slug: string; nom_commercial: string }[];
    },
  });

  /* ───────── Compteurs, filles, articles, régions ───────── */
  useEffect(() => {
    if (!categorieMere || routeLoading) return;
    let cancelled = false;
    setExtrasLoading(true);

    (async () => {
      const cible = categorieFille ?? categorieMere;
      const [compteurs, fillesRes, articlesRes, regionsRes] = await Promise.all([
        supabase
          .from("categories_compteurs")
          .select("id, nb_prestataires_actifs")
          .in("id", [categorieMere.id, ...(categorieFille ? [categorieFille.id] : [])]),
        supabase
          .from("categories")
          .select("id, nom, slug, ordre_affichage")
          .eq("parent_id", categorieMere.id)
          .eq("est_active", true)
          .order("ordre_affichage", { ascending: true }),
        supabase
          .from("articles_blog")
          .select("slug, titre, extrait, publie_le")
          .eq("est_publie", true)
          .eq("categorie_liee_slug", cible.slug)
          .order("publie_le", { ascending: false, nullsFirst: false })
          .limit(6),
        supabase
          .from("pages_regions_mariage")
          .select("slug_region, nom_region")
          .eq("est_publiee", true)
          .order("nom_region", { ascending: true }),
      ]);

      if (cancelled) return;
      const compteurMap = new Map<string, number>(
        (compteurs.data ?? []).map((c: any) => [c.id, c.nb_prestataires_actifs ?? 0]),
      );
      setNbActifs(compteurMap.get(cible.id) ?? null);

      const fillesIds = (fillesRes.data ?? []).map((f: any) => f.id);
      let fillesCompteurs = new Map<string, number>();
      if (fillesIds.length) {
        const { data } = await supabase
          .from("categories_compteurs")
          .select("id, nb_prestataires_actifs")
          .in("id", fillesIds);
        if (cancelled) return;
        fillesCompteurs = new Map(
          (data ?? []).map((c: any) => [c.id, c.nb_prestataires_actifs ?? 0]),
        );
      }

      setFilles(
        (fillesRes.data ?? []).map((f: any) => ({
          id: f.id,
          nom: f.nom,
          slug: f.slug,
          nb: fillesCompteurs.get(f.id) ?? 0,
        })),
      );
      setArticles((articlesRes.data ?? []) as ArticleRow[]);
      setRegions((regionsRes.data ?? []) as RegionRow[]);
      setExtrasLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [categorieMere, categorieFille, routeLoading]);

  const catCible = categorieFille ?? categorieMere;
  const faq = useMemo(() => parseFaq(catCible?.faq), [catCible]);

  const zoneLabel: ZoneLabel | null = useMemo(() => {
    if (!zone) return null;
    return { type: zone.type as ZoneLabel["type"], label: zone.label };
  }, [zone]);

  const lieuLabel = useMemo(() => {
    if (etat.ville) return `${etat.ville.label} — ${etat.ville.radius} km`;
    if (etat.zones.length) return getCondensedZoneNames(etat.zones).join(", ");
    return null;
  }, [etat.ville, etat.zones]);

  const filtresActifs = aDesFiltres(etat);
  const nbAffiche = filtresActifs || zone || fallbackSlug ? nbTotal : (nbActifs ?? nbTotal);

  const seo = useMemo(() => {
    if (!categorieMere || !catCible) return null;
    const metaZone = fallbackSlug ? fallbackSlug : zone ? zone.label : "France";
    const h1 = fallbackSlug ? `Résultats pour « ${fallbackSlug} »` : titreH1(catCible, zoneLabel);
    const metaTitle = catCible.meta_title?.trim()
      ? catCible.meta_title.trim()
      : metaTitreAuto(catCible, metaZone);
    const metaDescription = catCible.meta_description?.trim()
      ? injecteNombre(catCible.meta_description.trim(), nbAffiche)
      : metaDescriptionAuto(catCible, nbAffiche, metaZone);
    const canonicalPath = slug2
      ? `/prestataires/${slugMere}/${slug2}`
      : `/prestataires/${slugMere}`;
    return {
      h1,
      metaTitle,
      metaDescription,
      canonicalPath,
      canonicalUrl: `${SITE_URL}${canonicalPath}`,
      metaZone,
    };
  }, [categorieMere, catCible, zone, zoneLabel, nbAffiche, slugMere, slug2, fallbackSlug]);

  const hardNotFound =
    notFound ||
    (!routeLoading && !resultatsLoading && !!fallbackSlug && nbTotal === 0 && !zone);

  usePrerenderStatus(
    hardNotFound
      ? "error"
      : routeLoading || resultatsLoading || extrasLoading || !seo
        ? "loading"
        : "ready",
  );

  const nbAvecPrix = metaCompte(comptes, "__budget");
  const nbAvecNote = metaCompte(comptes, "__note");
  const tris = trisDisponibles(nbAvecPrix, nbAvecNote, !!lieuLabel);
  const chipsRapides = useMemo(
    () => champsVisibles(comptes).filter((c) => c.filtre_rapide).slice(0, 5),
    [comptes],
  );
  const champsPourTags = useMemo(() => champsVisibles(comptes), [comptes]);

  if (hardNotFound) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <h1 className="font-serif text-3xl text-foreground">Page introuvable</h1>
        <p className="font-sans text-sm text-muted-foreground max-w-md">
          Nous n'avons trouvé ni catégorie ni zone correspondant à cette adresse.
        </p>
        <div className="flex flex-wrap gap-3 justify-center mt-2">
          <Link
            to="/recherche"
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded font-sans text-sm"
          >
            Parcourir par catégorie
          </Link>
          <Link
            to="/"
            className="px-5 py-2.5 border border-border rounded font-sans text-sm text-foreground"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  const showSkeleton = routeLoading || !seo || !catCible;
  const seoIntro = injecteNombre(catCible?.seo_intro, nbAffiche);
  const seoBody = catCible?.seo_body?.trim() || catCible?.contenu_seo?.trim() || "";
  const majDate = catCible?.updated_at
    ? new Date(catCible.updated_at).toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const breadcrumbItems = categorieMere
    ? [
        { name: "Accueil", url: "/" },
        { name: "Prestataires", url: "/recherche" },
        { name: categorieMere.nom, url: `/prestataires/${slugMere}` },
        ...(categorieFille
          ? [
              {
                name: categorieFille.nom,
                url: `/prestataires/${slugMere}/${categorieFille.slug}`,
              },
            ]
          : []),
      ]
    : [];

  const listeResultats = (
    <>
      {resultatsLoading && !resultats.length ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="overflow-hidden rounded-lg border border-border bg-card">
              <div className="aspect-[4/3] animate-pulse bg-muted" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : resultats.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-14 text-center">
          <h2 className="mb-2 font-serif text-2xl text-foreground">
            Aucun prestataire ne correspond à ces critères
          </h2>
          <p className="mx-auto mb-6 max-w-md font-sans text-sm text-muted-foreground">
            Retirez le dernier filtre posé ou élargissez la zone de recherche pour retrouver des
            résultats.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                const prochain = retirerDernierFiltre(etat, derniereCle.current);
                derniereCle.current = null;
                appliquerFiltres(prochain, "filter_apply");
              }}
              className="min-h-[44px] rounded-lg bg-primary px-5 font-sans text-sm font-semibold text-primary-foreground"
            >
              Retirer le dernier filtre
            </button>
            {peutElargirRayon(etat) && (
              <button
                type="button"
                onClick={() => appliquerFiltres(elargirRayon(etat), "filter_apply")}
                className="min-h-[44px] rounded-lg border border-border px-5 font-sans text-sm font-semibold text-foreground"
              >
                Élargir le rayon
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
              grandEcran ? "xl:grid-cols-2" : "xl:grid-cols-3"
            } ${isPlaceholderData ? "opacity-60 transition-opacity" : ""}`}
          >
            {resultats.map((p, i) => (
              <CartePrestataire
                key={p.id}
                prestataire={p}
                categorieLabel={catCible ? singulier(catCible) : null}
                champsPourTags={champsPourTags}
                prioritaire={i === 0}
                onSurvol={setSelectionId}
              />
            ))}
          </div>

          <div className="mt-8 flex flex-col items-center gap-2">
            <p className="font-sans text-sm text-muted-foreground">
              {resultats.length} sur {nbTotal} affichés
            </p>
            {resultats.length < nbTotal && (
              <button
                type="button"
                onClick={() => {
                  setLots((l) => l + 1);
                  trackEvent("load_more", { nb_affiches: resultats.length + LOT_RESULTATS });
                }}
                className="min-h-[44px] rounded-lg border border-border px-6 font-sans text-sm font-semibold text-foreground hover:border-or-riche hover:text-or-riche"
              >
                Voir plus
              </button>
            )}
          </div>
        </>
      )}
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {seo && catCible && (
        <>
          <SeoHead
            title={seo.metaTitle}
            description={seo.metaDescription}
            canonicalUrl={seo.canonicalUrl}
            siteName="LesNoces.net"
            noindex={filtresActifs}
          />
          <JsonLd
            schema={[
              buildCategoryListJsonLd({
                name: seo.h1,
                description: seo.metaDescription,
                canonicalPath: seo.canonicalPath,
                items: (slugsTous ?? resultats).map((p, i) => ({
                  name: p.nom_commercial,
                  slug: p.slug,
                  position: i + 1,
                })),
              }),
              buildBreadcrumbJsonLd(breadcrumbItems),
              ...(faq.length ? [buildFaqPageJsonLd(faq)] : []),
            ]}
          />
        </>
      )}

      <div className="mx-auto max-w-[1500px] px-4 py-6 md:px-8 md:py-10">
        {/* Pastille de recherche : catégorie + lieu, module existant inchangé */}
        {catCible && (
          <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-border bg-card px-4 py-3 sm:flex-row sm:items-center">
            <span className="shrink-0 font-serif text-lg text-foreground">{catCible.nom}</span>
            <span className="hidden h-6 w-px bg-border sm:block" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <LocationPicker
                value={etat.zones}
                citySearch={etat.ville}
                onChange={(zones) => {
                  derniereCle.current = "zones";
                  appliquerFiltres({ ...etat, zones, ville: null }, "filter_apply");
                }}
                onCitySearchChange={(ville) => {
                  derniereCle.current = "ville";
                  appliquerFiltres({ ...etat, ville, zones: [] }, "filter_apply");
                }}
                placeholder="Ville, région ou département"
              />
            </div>
          </div>
        )}

        {/* Chips rapides + accès aux filtres */}
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPanneauOuvert(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-card px-4 font-sans text-sm font-medium text-foreground hover:border-or-riche"
          >
            <SlidersHorizontal size={16} />
            Filtres
            {nbFiltresActifs(etat) > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-or-riche px-1 font-sans text-[11px] text-white">
                {nbFiltresActifs(etat)}
              </span>
            )}
          </button>
          {chipsRapides.map((chip) => {
            const actif =
              chip.type_champ === "booleen"
                ? etat.champs[chip.cle] === true
                : Array.isArray(etat.champs[chip.cle]) &&
                  (etat.champs[chip.cle] as string[]).length > 0;
            return (
              <button
                key={chip.cle}
                type="button"
                aria-pressed={actif}
                onClick={() => {
                  if (chip.type_champ !== "booleen") {
                    setPanneauOuvert(true);
                    return;
                  }
                  const champs = { ...etat.champs };
                  if (actif) delete champs[chip.cle];
                  else champs[chip.cle] = true;
                  derniereCle.current = chip.cle;
                  appliquerFiltres({ ...etat, champs }, "quick_filter_toggle");
                }}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-4 font-sans text-sm transition-colors ${
                  actif
                    ? "border-or-riche bg-or-riche text-white"
                    : "border-border bg-card text-foreground hover:border-or-riche"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
          {filtresActifs && (
            <button
              type="button"
              onClick={() => appliquerFiltres(FILTRES_INITIAUX, "filter_apply")}
              className="inline-flex min-h-[44px] items-center gap-1 font-sans text-sm text-muted-foreground hover:text-foreground"
            >
              <X size={14} />
              Tout effacer
            </button>
          )}
        </div>

        {/* Fil d'Ariane */}
        {categorieMere && (
          <nav aria-label="Fil d'ariane" className="mb-5">
            <ol className="flex flex-wrap items-center gap-2 font-sans text-xs text-muted-foreground">
              {breadcrumbItems.map((item, i) => {
                const last = i === breadcrumbItems.length - 1;
                return (
                  <li key={item.url} className="flex items-center gap-2">
                    {last ? (
                      <span className="font-semibold text-foreground">{item.name}</span>
                    ) : (
                      <>
                        <Link to={item.url} className="hover:text-or-riche hover:underline">
                          {item.name}
                        </Link>
                        <span aria-hidden="true">›</span>
                      </>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        )}

        <header className="mb-6">
          {seo ? (
            <>
              <h1 className="mb-3 font-serif text-3xl text-foreground md:text-4xl">{seo.h1}</h1>
              <p className="max-w-3xl font-sans text-base text-muted-foreground">
                {sousTitre(nbAffiche)}
              </p>
            </>
          ) : (
            <>
              <div className="mb-3 h-9 w-2/3 max-w-xl animate-pulse rounded bg-muted" />
              <div className="h-5 w-1/2 max-w-md animate-pulse rounded bg-muted" />
            </>
          )}
        </header>

        {/* L'essentiel : replié, mais toujours présent dans le HTML */}
        {seoIntro && (
          <section className="mb-8 rounded-xl border border-border bg-secondary/40 px-5 py-5 md:px-7">
            <p className="mb-3 font-sans text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              L'essentiel
            </p>
            <div
              className={`whitespace-pre-line font-sans text-[15px] leading-relaxed text-foreground ${
                introOuverte ? "" : "line-clamp-3"
              }`}
            >
              {seoIntro}
            </div>
            <button
              type="button"
              onClick={() => setIntroOuverte((v) => !v)}
              aria-expanded={introOuverte}
              className="mt-3 min-h-[44px] font-sans text-sm font-semibold text-or-riche hover:underline"
            >
              {introOuverte ? "Réduire" : "En savoir plus"}
            </button>
          </section>
        )}

        {fallbackSlug && !showSkeleton && (
          <div className="mb-6 rounded border border-border bg-muted/50 px-4 py-3 font-sans text-sm text-muted-foreground">
            Résultats approximatifs pour «&nbsp;{fallbackSlug}&nbsp;».
          </div>
        )}

        {/* Barre de résultats : un seul chiffre + tri */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p className="font-sans text-sm text-muted-foreground" aria-live="polite">
            {resultatsLoading && !resultats.length
              ? "Recherche en cours…"
              : `${nbTotal} prestataire${nbTotal > 1 ? "s" : ""}`}
          </p>
          {tris.length > 1 && (
            <label className="flex items-center gap-2 font-sans text-sm text-muted-foreground">
              Trier par
              <select
                value={etat.tri}
                onChange={(e) => {
                  const tri = e.target.value as EtatFiltres["tri"];
                  appliquerFiltres({ ...etat, tri });
                  trackEvent("sort_change", { tri });
                }}
                className="min-h-[44px] max-w-full rounded-lg border border-border bg-card px-3 font-sans text-sm text-foreground"
              >
                {tris.map((t) => (
                  <option key={t} value={t}>
                    {LIBELLES_TRI[t]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {/* Liste + carte côte à côte à partir de 1024 px */}
        {grandEcran && resultats.length > 0 ? (
          <div className="grid grid-cols-[minmax(0,1fr)_420px] gap-6 xl:grid-cols-[minmax(0,1fr)_480px]">
            <div>{listeResultats}</div>
            <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-hidden rounded-xl border border-border">
              <CarteResultats
                prestataires={resultats}
                selectionId={selectionId}
                onSelection={setSelectionId}
                onRechercherZone={(centre) => {
                  appliquerFiltres(
                    {
                      ...etat,
                      ville: {
                        lat: centre.lat,
                        lng: centre.lng,
                        radius: etat.ville?.radius ?? 50,
                        label: "Zone affichée",
                      },
                      zones: [],
                    },
                    "filter_apply",
                  );
                }}
                categorieNom={catCible?.nom ?? "Prestataires"}
                lieuLabel={lieuLabel}
                nbFiltres={nbFiltresActifs(etat)}
                onOuvrirFiltres={() => setPanneauOuvert(true)}
                onRetour={() => setSelectionId(null)}
              />
            </div>
          </div>
        ) : (
          listeResultats
        )}

        {/* Éditorial */}
        {!showSkeleton && catCible && seoBody && (
          <section className="mt-16">
            <h2 className="mb-5 font-serif text-2xl text-foreground md:text-3xl">
              {titreEditorial(catCible)}
            </h2>
            <CategorieEditorial source={seoBody} />
          </section>
        )}

        {/* Maillage vers les catégories filles */}
        {!showSkeleton && catCible && filles.length > 0 && (
          <section className="mt-12">
            <h3 className="mb-4 font-serif text-lg text-foreground">
              {titreTypes(categorieMere ?? catCible)}
            </h3>
            <ul className="flex flex-wrap gap-3">
              {filles.map((f) => (
                <li key={f.id}>
                  <Link
                    to={`/prestataires/${slugMere}/${f.slug}`}
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 font-sans text-sm text-foreground transition-colors hover:border-or-riche hover:text-or-riche"
                  >
                    {f.nom}
                    {f.nb > 0 && (
                      <span className="font-sans text-xs text-muted-foreground">{f.nb}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* FAQ */}
        {!showSkeleton && faq.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 font-serif text-2xl text-foreground md:text-3xl">
              Questions fréquentes
            </h2>
            <div className="space-y-3">
              {faq.map((q, i) => (
                <details
                  key={i}
                  className="group rounded-xl border border-border bg-card px-5 py-4"
                  open={i === 0}
                >
                  <summary className="cursor-pointer list-none font-sans text-[15px] font-semibold text-foreground marker:hidden">
                    {q.question}
                  </summary>
                  <p className="mt-3 font-sans text-[15px] leading-relaxed text-muted-foreground">
                    {q.reponse}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Maillage régions */}
        {!showSkeleton && catCible && regions.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-4 font-serif text-2xl text-foreground md:text-3xl">
              Se marier en région
            </h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 font-sans text-sm">
              {regions.map((r) => (
                <li key={r.slug_region}>
                  <Link
                    to={`/mariage/${r.slug_region}`}
                    className="text-muted-foreground hover:text-or-riche hover:underline"
                  >
                    Mariage en {r.nom_region}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Articles liés */}
        {!showSkeleton && articles.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-4 font-serif text-2xl text-foreground md:text-3xl">
              À lire sur le magazine
            </h2>
            <ul className="space-y-3">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link
                    to={`/blog/${a.slug}`}
                    className="font-sans text-[15px] font-semibold text-foreground hover:text-or-riche hover:underline"
                  >
                    {a.titre}
                  </Link>
                  {a.extrait && (
                    <p className="line-clamp-2 font-sans text-sm text-muted-foreground">
                      {a.extrait}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {majDate && !showSkeleton && (
          <p className="mt-12 font-sans text-xs text-muted-foreground">Mis à jour le {majDate}</p>
        )}
      </div>

      {/* Bouton flottant carte : uniquement sous 1024 px */}
      {!grandEcran && resultats.length > 0 && (
        <button
          type="button"
          onClick={() => {
            setCarteMobileOuverte(true);
            trackEvent("view_toggle", { vue: "carte" });
          }}
          className="fixed bottom-6 left-1/2 z-40 flex min-h-[48px] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-foreground px-5 py-3 font-sans text-sm font-semibold text-background shadow-elevated"
        >
          <MapIcon size={18} />
          Carte
          <span className="rounded-full bg-background/20 px-2 py-0.5 text-xs">{nbTotal}</span>
        </button>
      )}

      {/* Carte plein écran sur mobile */}
      {!grandEcran && carteMobileOuverte && (
        <div className="fixed inset-0 z-50 flex flex-col bg-card">
          <CarteResultats
            prestataires={resultats}
            selectionId={selectionId}
            onSelection={setSelectionId}
            onRechercherZone={(centre) => {
              appliquerFiltres(
                {
                  ...etat,
                  ville: {
                    lat: centre.lat,
                    lng: centre.lng,
                    radius: etat.ville?.radius ?? 50,
                    label: "Zone affichée",
                  },
                  zones: [],
                },
                "filter_apply",
              );
              setCarteMobileOuverte(false);
            }}
            categorieNom={catCible?.nom ?? "Prestataires"}
            lieuLabel={lieuLabel}
            nbFiltres={nbFiltresActifs(etat)}
            onOuvrirFiltres={() => setPanneauOuvert(true)}
            onRetour={() => {
              setCarteMobileOuverte(false);
              trackEvent("view_toggle", { vue: "liste" });
            }}
          />
          <button
            type="button"
            onClick={() => setCarteMobileOuverte(false)}
            className="m-3 flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-border font-sans text-sm font-semibold text-foreground"
          >
            <List size={16} />
            Retour à la liste
          </button>
        </div>
      )}

      {categorieMere && (
        <PanneauFiltres
          open={panneauOuvert}
          onOpenChange={setPanneauOuvert}
          etat={etat}
          onAppliquer={(prochain) => {
            derniereCle.current = null;
            appliquerFiltres(prochain, "filter_apply");
          }}
          categorieMereId={categorieMere.id}
          categorieFilleId={categorieFille?.id ?? null}
          categorieNom={catCible?.nom.toLocaleLowerCase("fr-FR") ?? "prestataires"}
          comptes={comptes}
        />
      )}
    </div>
  );
}
