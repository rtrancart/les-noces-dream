import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Star, SlidersHorizontal, MapPin, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import LocationPicker, { type CitySearchData } from "@/components/LocationPicker";
import CategoryPicker, { type CategoryOption, getCondensedCategoryNames } from "@/components/CategoryPicker";
import CartePrestataire, { type PrestataireResultat } from "@/components/search/CartePrestataire";
import CarteResultats from "@/components/search/CarteResultats";

/** Fiche de recherche : colonnes de la card + clés de filtrage local. */
type PrestataireRecherche = PrestataireResultat & {
  zones_intervention: string[];
  categorie_mere_id: string | null;
  categorie_fille_id: string | null;
};
import { useIsMobile } from "@/hooks/use-mobile";
import { REGIONS, DOM, getZoneLabel, getCondensedZoneNames } from "@/lib/zonesIntervention";
import { haversineDistanceKm } from "@/lib/haversine";
import { trackEvent } from "@/lib/analytics";
import { useTracking } from "@/hooks/useTracking";
import SeoHead from "@/components/SeoHead";
import { usePrerenderStatus } from "@/contexts/PrerenderContext";
import { useZones, type ZoneRefRow } from "@/contexts/ZonesContext";


/* ─── Hook: fetch data ──────────────────────────────────── */

function useSearchData() {
  const [providers, setProviders] = useState<PrestataireRecherche[]>([]);
  const [categoryTree, setCategoryTree] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      const [prestRes, catRes] = await Promise.all([
        supabase
          .from("prestataires_public")
          .select("id, nom_commercial, slug, description_courte, ville, code_postal, region, photo_principale_url, urls_galerie, note_moyenne, nombre_avis, prix_depart, est_premium, est_verifie, champs_specifiques, taux_reponse, taux_reponse_nb_demandes_90j, zones_intervention, categorie_mere_id, categorie_fille_id, latitude, longitude, score_tri")
          .eq("statut", "actif")
          .order("score_tri", { ascending: false, nullsFirst: false })
          .order("est_premium", { ascending: false })
          .order("note_moyenne", { ascending: false }),
        supabase
          .from("categories")
          .select("id, nom, slug, icone_url, parent_id")
          .eq("est_active", true)
          .order("ordre_affichage"),
      ]);

      if (catRes.data) {
        const roots = catRes.data.filter((c) => !c.parent_id);
        const tree: CategoryOption[] = roots.map((r) => ({
          id: r.id,
          nom: r.nom,
          slug: r.slug,
          icone_url: r.icone_url,
          children: catRes.data
            .filter((c) => c.parent_id === r.id)
            .map((c) => ({ id: c.id, nom: c.nom, slug: c.slug, icone_url: c.icone_url })),
        }));
        setCategoryTree(tree);
      }

      if (prestRes.data) {
        setProviders(
          prestRes.data.map((p) => ({
            id: p.id,
            nom_commercial: p.nom_commercial,
            slug: p.slug,
            description_courte: p.description_courte,
            ville: p.ville,
            code_postal: (p as any).code_postal,
            region: p.region,
            photo_principale_url: p.photo_principale_url,
            urls_galerie: (p as any).urls_galerie ?? [],
            note_moyenne: p.note_moyenne,
            nombre_avis: p.nombre_avis,
            prix_depart: p.prix_depart,
            est_premium: p.est_premium ?? false,
            est_verifie: (p as any).est_verifie ?? false,
            champs_specifiques: (p as any).champs_specifiques ?? {},
            taux_reponse: (p as any).taux_reponse ?? null,
            taux_reponse_nb_demandes_90j: (p as any).taux_reponse_nb_demandes_90j ?? null,
            distance_km: null,
            zones_intervention: (p as any).zones_intervention ?? [],
            categorie_mere_id: (p as any).categorie_mere_id,
            categorie_fille_id: (p as any).categorie_fille_id,
            latitude: (p as any).latitude,
            longitude: (p as any).longitude,
          }))
        );
      }

      setLoading(false);
    }
    fetch();
  }, []);

  return { providers, categoryTree, loading };
}

/* ─── Helper: zone matching ──────────────────────────────── */

/**
 * Expand selected zones with the départements of each selected région.
 * Bounded strictly to the région → children relation of zones_reference,
 * so DOM / pays (belgique, monaco…) are never pulled in by an expansion.
 */
function expandZones(selectedZones: string[], zoneRows: ZoneRefRow[]): Set<string> {
  const set = new Set(selectedZones);
  if (selectedZones.length === 0) return set;
  const selectedRegions = new Set(
    zoneRows
      .filter((r) => r.type === "region" && selectedZones.includes(r.zone_value))
      .map((r) => r.zone_value)
  );
  if (selectedRegions.size === 0) return set;
  for (const r of zoneRows) {
    if (
      r.type === "departement" &&
      r.parent_region_zone_value &&
      selectedRegions.has(r.parent_region_zone_value)
    ) {
      set.add(r.zone_value);
    }
  }
  return set;
}

function matchesZones(provider: any, selectedZones: string[], expanded: Set<string>): boolean {
  if (selectedZones.length === 0) return true;
  if (selectedZones.includes("france_entiere")) return true;

  // Match by provider region field
  const regionLabel = provider.region;
  const regionMatch = REGIONS.find((r) => r.label === regionLabel);
  if (regionMatch) {
    const deptValues = regionMatch.departements.map((d) => d.value);
    if (deptValues.some((d) => selectedZones.includes(d))) return true;
    if (selectedZones.includes(regionMatch.value)) return true;
  }

  // Match by zones_intervention (canonical zone_value, région expanded to its départements)
  const zones: string[] = provider.zones_intervention ?? [];
  return zones.some((z: string) => z === "france_entiere" || expanded.has(z));
}


/* ─── Page ──────────────────────────────────────────────── */

export default function Recherche() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { providers: allProviders, categoryTree, loading } = useSearchData();

  usePrerenderStatus(
    loading ? "loading" : categoryTree.length > 0 ? "ready" : "error",
  );
  const isMobile = useIsMobile();
  const { bySlug: zoneIndex } = useZones();

  const { trackSearch } = useTracking();

  const [locationZones, setLocationZones] = useState<string[]>(() => {
    const lieu = searchParams.get("lieu");
    return lieu ? lieu.split(",") : [];
  });
  const [categorySlugs, setCategorySlugs] = useState<string[]>(() => {
    const cat = searchParams.get("categorie");
    return cat ? cat.split(",") : [];
  });
  const [priceFilters, setPriceFilters] = useState<string[]>([]);
  const [ratingFilter, setRatingFilter] = useState(false);
  const [citySearch, setCitySearch] = useState<CitySearchData | null>(() => {
    const ville = searchParams.get("ville");
    if (!ville) return null;
    const parts = ville.split(",");
    if (parts.length >= 4) {
      return {
        lat: parseFloat(parts[0]),
        lng: parseFloat(parts[1]),
        radius: parseInt(parts[2], 10),
        label: decodeURIComponent(parts.slice(3).join(",")),
      };
    }
    return null;
  });
  const [showMap, setShowMap] = useState(true);
  const [showMobileMap, setShowMobileMap] = useState(false);
  const [hoveredProvider, setHoveredProvider] = useState<string | null>(null);

  // Sync state from URL when it changes (e.g. clicking a header category while already on /recherche)
  useEffect(() => {
    const cat = searchParams.get("categorie");
    const nextCats = cat ? cat.split(",") : [];
    setCategorySlugs((prev) =>
      prev.length === nextCats.length && prev.every((v, i) => v === nextCats[i]) ? prev : nextCats
    );

    const lieu = searchParams.get("lieu");
    const nextZones = lieu ? lieu.split(",") : [];
    setLocationZones((prev) =>
      prev.length === nextZones.length && prev.every((v, i) => v === nextZones[i]) ? prev : nextZones
    );

    const ville = searchParams.get("ville");
    if (!ville) {
      setCitySearch((prev) => (prev === null ? prev : null));
    } else {
      const parts = ville.split(",");
      if (parts.length >= 4) {
        const next: CitySearchData = {
          lat: parseFloat(parts[0]),
          lng: parseFloat(parts[1]),
          radius: parseInt(parts[2], 10),
          label: decodeURIComponent(parts.slice(3).join(",")),
        };
        setCitySearch((prev) =>
          prev &&
          prev.lat === next.lat &&
          prev.lng === next.lng &&
          prev.radius === next.radius &&
          prev.label === next.label
            ? prev
            : next
        );
      }
    }
  }, [searchParams]);


  // Build category ID set from slugs
  const categoryIds = useMemo(() => {
    const ids = new Set<string>();
    for (const cat of categoryTree) {
      if (categorySlugs.includes(cat.slug)) {
        ids.add(cat.id);
      }
      cat.children?.forEach((c) => {
        if (categorySlugs.includes(c.slug)) {
          ids.add(c.id);
          // Also include parent so providers assigned only to the parent category appear
          ids.add(cat.id);
        }
      });
    }
    return ids;
  }, [categorySlugs, categoryTree]);

  // Filter providers
  const filteredProviders = useMemo(() => {
    let result = [...allProviders];

    // Category filter
    if (categoryIds.size > 0) {
      result = result.filter(
        (p) =>
          categoryIds.has((p as any).categorie_mere_id) ||
          categoryIds.has((p as any).categorie_fille_id)
      );
    }

    // Location filter: city+radius OR zones
    if (citySearch) {
      result = result.filter((p) => {
        const lat = (p as any).latitude;
        const lng = (p as any).longitude;
        if (lat == null || lng == null) return false;
        return haversineDistanceKm(citySearch.lat, citySearch.lng, lat, lng) <= citySearch.radius;
      });
    } else if (locationZones.length > 0) {
      const expanded = expandZones(locationZones, Array.from(zoneIndex.values()));
      result = result.filter((p) => matchesZones(p, locationZones, expanded));
    }


    // Price filter
    if (priceFilters.length > 0) {
      result = result.filter((p) => {
        if (!p.prix_depart) return false;
        return priceFilters.some((f) => {
          if (f === "€") return p.prix_depart! < 1000;
          if (f === "€€") return p.prix_depart! >= 1000 && p.prix_depart! < 3000;
          if (f === "€€€") return p.prix_depart! >= 3000 && p.prix_depart! < 6000;
          if (f === "€€€€") return p.prix_depart! >= 6000;
          return true;
        });
      });
    }

    // Rating filter
    if (ratingFilter) {
      result = result.filter((p) => (p.note_moyenne ?? 0) >= 4.5);
    }

    // Distance affichée sur les cards quand une ville est choisie
    if (citySearch) {
      result = result.map((p) => ({
        ...p,
        distance_km:
          p.latitude != null && p.longitude != null
            ? haversineDistanceKm(citySearch.lat, citySearch.lng, p.latitude, p.longitude)
            : null,
      }));
    }

    return result;
  }, [allProviders, categoryIds, locationZones, priceFilters, ratingFilter, citySearch, zoneIndex]);

  // Update URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (categorySlugs.length > 0) params.set("categorie", categorySlugs.join(","));
    if (citySearch) {
      params.set("ville", `${citySearch.lat},${citySearch.lng},${citySearch.radius},${encodeURIComponent(citySearch.label)}`);
    } else if (locationZones.length > 0) {
      params.set("lieu", locationZones.join(","));
    }
    setSearchParams(params, { replace: true });

    // Track search event
    if (categorySlugs.length > 0 || locationZones.length > 0 || citySearch) {
      const search_term = citySearch?.label
        ? citySearch.label.toLowerCase().replace(/\s+/g, "-")
        : locationZones.join(",");
      trackEvent("recherche", {
        categorie: categorySlugs.join(",") || undefined,
        lieu: citySearch?.label || locationZones.join(",") || undefined,
      });
      trackSearch(search_term, {
        search_type: citySearch ? "city_radius" : "zones",
        search_category: categorySlugs[0],
        ...(citySearch ? { search_radius: citySearch.radius } : {}),
      });
    }
  }, [categorySlugs, locationZones, citySearch]);

  // Dynamic title from filters
  const seoParts = useMemo(() => {
    const catNames = getCondensedCategoryNames(categoryTree, categorySlugs);
    const catPart = catNames.length > 0 ? catNames.join(", ") : "Prestataires de mariage";

    if (citySearch) {
      return { catPart, locPart: ` à ${citySearch.label}`, locLabel: citySearch.label };
    }

    const locLabels = getCondensedZoneNames(locationZones);
    const locLabel = locLabels.length > 0 ? locLabels.join(", ") : "France";
    const locPart = locLabels.length > 0 ? ` à ${locLabels.join(", ")}` : " en France";
    return { catPart, locPart, locLabel };
  }, [categorySlugs, locationZones, categoryTree, citySearch]);

  const dynamicTitle = useMemo(() => {
    if (citySearch) {
      return `${seoParts.catPart} à ${citySearch.label} (${citySearch.radius} km)`;
    }
    return `${seoParts.catPart}${seoParts.locPart}`;
  }, [seoParts, citySearch]);

  const seoTitle = `${seoParts.catPart}${seoParts.locPart} — prestataires haut de gamme | LesNoces.net`;
  const seoDescription = `Trouvez votre ${seoParts.catPart.toLowerCase()}${seoParts.locPart} : prestataires haut de gamme sélectionnés par LesNoces.net. Comparez les avis vérifiés et demandez vos devis gratuitement.`;



  const togglePrice = (p: string) =>
    setPriceFilters((prev) => (prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]));

  const firstFour = showMap && !isMobile ? filteredProviders.slice(0, 4) : [];
  const remaining = showMap && !isMobile ? filteredProviders.slice(4) : filteredProviders;

  /* Paramètres partagés de la vue carte (desktop et mobile). */
  const nbFiltresRecherche = priceFilters.length + (ratingFilter ? 1 : 0);
  const lieuLabelCarte = citySearch
    ? `${citySearch.label} — ${citySearch.radius} km`
    : seoParts.locLabel === "France"
      ? null
      : seoParts.locLabel;
  const rechercherDansZone = (centre: { lat: number; lng: number }) => {
    setCitySearch({
      lat: centre.lat,
      lng: centre.lng,
      radius: citySearch?.radius ?? 50,
      label: "Zone affichée",
    });
    setLocationZones([]);
  };
  const ouvrirFiltres = () => window.scrollTo({ top: 0, behavior: "smooth" });

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SeoHead
        title={`${dynamicTitle} | LesNoces.net`}
        description={`${dynamicTitle}. Comparez les meilleurs prestataires de mariage sélectionnés par LesNoces.net.`}
        canonicalUrl="/recherche"
        noindex={
          searchParams.has("lieu") ||
          searchParams.has("categorie") ||
          searchParams.has("ville")
        }
      />

      <div className="sticky top-20 z-20 bg-card border-b border-border shadow-sm">
        <div className="px-3 md:px-6 py-4">
          <div className="max-w-[2000px] mx-auto">
            {/* Search bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-0 md:justify-between mb-4">
              <div className="flex-1 max-w-3xl">
                <div className="flex flex-col md:flex-row items-stretch md:items-center bg-card border border-border rounded-xl md:rounded-full shadow-sm hover:shadow-card transition-shadow">
                  <div className="flex-1 px-4 md:px-6 py-3 border-b md:border-b-0 md:border-r border-border">
                    <CategoryPicker
                      categories={categoryTree}
                      value={categorySlugs}
                      onChange={setCategorySlugs}
                      placeholder="Tous les prestataires"
                    />
                  </div>
                  <div className="flex-1 px-4 md:px-6 py-3">
                    <LocationPicker
                      value={locationZones}
                      onChange={setLocationZones}
                      citySearch={citySearch}
                      onCitySearchChange={setCitySearch}
                      placeholder="Où ?"
                    />
                  </div>
                  <Button className="rounded-b-xl md:rounded-full m-0 md:m-1 h-12 px-6 shrink-0 gap-2">
                    <Search size={18} />
                    <span className="font-sans text-sm font-semibold">Rechercher</span>
                  </Button>
                </div>
              </div>
              <button
                onClick={() => setShowMap(!showMap)}
                className="hidden md:flex ml-4 px-5 py-3 border border-border rounded-full hover:border-primary transition-colors font-sans text-sm font-semibold items-center gap-2"
              >
                <MapPin size={18} />
                {showMap ? "Masquer la carte" : "Afficher la carte"}
              </button>
            </div>

            {/* Filter pills */}
            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    className={`flex-shrink-0 px-4 md:px-5 py-2.5 border rounded-full transition-all font-sans text-sm flex items-center gap-2 ${
                      priceFilters.length > 0 || ratingFilter
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-muted-foreground"
                    }`}
                  >
                    <SlidersHorizontal size={16} />
                    <span>Filtres</span>
                    {(priceFilters.length > 0 || ratingFilter) && (
                      <span className="ml-1 px-1.5 py-0.5 bg-primary text-primary-foreground rounded-full text-xs font-semibold">
                        {priceFilters.length + (ratingFilter ? 1 : 0)}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-[280px] p-4" align="start" sideOffset={8}>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-sans text-sm font-semibold text-foreground mb-3">Budget</h4>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: "€", label: "€ — Moins de 1 000 €" },
                          { value: "€€", label: "€€ — 1 000 à 3 000 €" },
                          { value: "€€€", label: "€€€ — 3 000 à 6 000 €" },
                          { value: "€€€€", label: "€€€€ — Plus de 6 000 €" },
                        ].map((p) => (
                          <label
                            key={p.value}
                            className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-secondary/50 cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={priceFilters.includes(p.value)}
                              onCheckedChange={() => togglePrice(p.value)}
                            />
                            <span className="font-sans text-sm">{p.value}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                    <div className="border-t border-border pt-3">
                      <label className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-secondary/50 cursor-pointer transition-colors">
                        <Checkbox
                          checked={ratingFilter}
                          onCheckedChange={() => setRatingFilter(!ratingFilter)}
                        />
                        <div className="flex items-center gap-1.5">
                          <Star size={14} className="text-primary fill-primary" />
                          <span className="font-sans text-sm">Excellente note (4.5+)</span>
                        </div>
                      </label>
                    </div>
                    {(priceFilters.length > 0 || ratingFilter) && (
                      <button
                        onClick={() => {
                          setPriceFilters([]);
                          setRatingFilter(false);
                        }}
                        className="w-full text-center text-sm text-primary font-sans hover:underline pt-1"
                      >
                        Réinitialiser les filtres
                      </button>
                    )}
                  </div>
                </PopoverContent>
              </Popover>

              {["€", "€€", "€€€", "€€€€"].map((price) => (
                <button
                  key={price}
                  onClick={() => togglePrice(price)}
                  className={`flex-shrink-0 px-5 py-2.5 border rounded-full transition-all font-sans text-sm ${
                    priceFilters.includes(price)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border text-foreground hover:border-muted-foreground"
                  }`}
                >
                  {price}
                </button>
              ))}

              <button
                onClick={() => setRatingFilter(!ratingFilter)}
                className={`flex-shrink-0 px-5 py-2.5 border rounded-full transition-all font-sans text-sm flex items-center gap-1.5 ${
                  ratingFilter
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-muted-foreground"
                }`}
              >
                <Star size={14} className={ratingFilter ? "fill-primary" : ""} />
                <span>Excellente note</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="px-3 md:px-6 py-6 md:py-8">
        <div className="max-w-[2000px] mx-auto">
          {filteredProviders.length > 0 ? (
            <>
              <h1 className="font-serif text-2xl md:text-3xl text-foreground mb-2">
                {dynamicTitle}
              </h1>
              <p className="font-sans text-sm text-muted-foreground mb-6">
                Plus de {filteredProviders.length} prestataire{filteredProviders.length > 1 ? "s" : ""}
              </p>

              {/* Top section: 2-col cards + map */}
              {!isMobile && showMap && (
                <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1fr] gap-6 mb-8">
                  <div className="md:col-span-2 grid grid-cols-2 gap-6">
                    {firstFour.map((p, i) => (
                      <CartePrestataire
                        key={p.id}
                        prestataire={p}
                        prioritaire={i === 0}
                        onSurvol={setHoveredProvider}
                      />
                    ))}
                  </div>
                  <div className="hidden md:block sticky top-[200px] h-[calc(100vh-220px)] overflow-hidden rounded-xl border border-border">
                    <CarteResultats
                      prestataires={filteredProviders}
                      selectionId={hoveredProvider}
                      onSelection={setHoveredProvider}
                      onRechercherZone={rechercherDansZone}
                      categorieNom={seoParts.catPart}
                      lieuLabel={lieuLabelCarte}
                      nbFiltres={nbFiltresRecherche}
                      onOuvrirFiltres={ouvrirFiltres}
                      onRetour={() => setShowMap(false)}
                    />
                  </div>
                </div>
              )}

              {/* Remaining providers grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {remaining.map((p) => (
                  <CartePrestataire
                    key={p.id}
                    prestataire={p}
                    onSurvol={setHoveredProvider}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 bg-secondary/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-muted-foreground" />
              </div>
              <h3 className="font-serif text-2xl text-foreground mb-2">Aucun résultat</h3>
              <p className="font-sans text-muted-foreground mb-6">
                Essayez d'ajuster vos filtres ou votre recherche
              </p>
              <Button
                onClick={() => {
                  setCategorySlugs([]);
                  setLocationZones([]);
                  setCitySearch(null);
                  setPriceFilters([]);
                  setRatingFilter(false);
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile map button */}
      {isMobile && filteredProviders.length > 0 && (
        <button
          onClick={() => setShowMobileMap(true)}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 px-5 py-3 bg-foreground hover:bg-accent text-background rounded-full shadow-elevated font-sans text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-all"
        >
          <MapPin size={18} />
          <span>Afficher la carte</span>
          <span className="px-2 py-0.5 bg-background/20 rounded-full text-xs">{filteredProviders.length}</span>
        </button>
      )}

      {/* Mobile map modal */}
      {showMobileMap && (
        <>
          <div className="fixed inset-0 bg-foreground/50 z-50 lg:hidden" onClick={() => setShowMobileMap(false)} />
          <div className="fixed inset-0 z-50 lg:hidden flex flex-col bg-card">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h3 className="font-serif text-xl text-foreground">Carte des prestataires</h3>
              <button onClick={() => setShowMobileMap(false)} className="p-2 hover:bg-secondary/50 rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="flex-1">
              <CarteResultats
                prestataires={filteredProviders}
                selectionId={hoveredProvider}
                onSelection={setHoveredProvider}
                onRechercherZone={rechercherDansZone}
                categorieNom={seoParts.catPart}
                lieuLabel={lieuLabelCarte}
                nbFiltres={nbFiltresRecherche}
                onOuvrirFiltres={ouvrirFiltres}
                onRetour={() => setShowMobileMap(false)}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
