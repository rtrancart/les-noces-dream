import { useEffect, useMemo, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MarkerClusterGroup } from "leaflet.markercluster";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, MapPin, Search, SlidersHorizontal, Star } from "lucide-react";
import { getImageUrl } from "@/lib/images";
import { formatPrix, type PrestataireResultat } from "./CartePrestataire";

const CENTRE_FRANCE: [number, number] = [46.603354, 1.888334];
const COULEUR_SELECTION = "#2A2520";
const COULEUR_OR = "#A57D27";

function echapper(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function etiquette(p: PrestataireResultat): string {
  const prix = formatPrix(p.prix_depart);
  if (prix) return prix.replace(/ /g, " ");
  const nom = p.nom_commercial ?? "";
  return nom.length > 18 ? `${nom.slice(0, 17)}…` : nom;
}

function iconePastille(p: PrestataireResultat, selectionne: boolean): L.DivIcon {
  const fond = selectionne ? COULEUR_SELECTION : "#ffffff";
  const texte = selectionne ? "#ffffff" : COULEUR_SELECTION;
  return L.divIcon({
    className: "",
    html: `<div style="transform:translate(-50%,-100%);display:inline-block;white-space:nowrap;background:${fond};color:${texte};border:1px solid ${selectionne ? COULEUR_SELECTION : "#e5ded4"};border-radius:999px;padding:6px 11px;font:600 12px Montserrat,sans-serif;box-shadow:0 2px 8px rgba(42,37,32,.25);">${echapper(etiquette(p))}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export default function CarteResultats({
  prestataires,
  selectionId,
  onSelection,
  onRechercherZone,
  categorieNom,
  lieuLabel,
  nbFiltres,
  onOuvrirFiltres,
  onRetour,
}: {
  prestataires: PrestataireResultat[];
  selectionId: string | null;
  onSelection: (id: string | null) => void;
  onRechercherZone: (centre: { lat: number; lng: number }) => void;
  categorieNom: string;
  lieuLabel: string | null;
  nbFiltres: number;
  onOuvrirFiltres: () => void;
  onRetour: () => void;
}) {
  const conteneurRef = useRef<HTMLDivElement>(null);
  const carteRef = useRef<L.Map | null>(null);
  const groupeRef = useRef<MarkerClusterGroup | null>(null);
  const marqueursRef = useRef<Map<string, L.Marker>>(new Map());
  const boutonZoneRef = useRef<HTMLButtonElement>(null);
  const deplacementInterne = useRef(false);
  const [emblaRef, emblaApi] = useEmblaCarousel({ align: "center", containScroll: "trimSnaps" });

  const localises = useMemo(
    () => prestataires.filter((p) => p.latitude != null && p.longitude != null),
    [prestataires],
  );

  const selectionRef = useRef(selectionId);
  selectionRef.current = selectionId;
  const onSelectionRef = useRef(onSelection);
  onSelectionRef.current = onSelection;

  // Initialisation unique de la carte.
  useEffect(() => {
    if (!conteneurRef.current || carteRef.current) return;
    const carte = L.map(conteneurRef.current, {
      center: CENTRE_FRANCE,
      zoom: 6,
      scrollWheelZoom: true,
      zoomControl: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(carte);

    const groupe = new MarkerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 48,
      // Pas d'animation : la vue carte peut être fermée à tout moment, et une
      // animation en cours lirait des repères déjà détruits.
      animate: false,
      animateAddingMarkers: false,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          className: "",
          html: `<div style="width:40px;height:40px;border-radius:50%;background:${COULEUR_OR};color:#fff;display:flex;align-items:center;justify-content:center;font:600 14px Montserrat,sans-serif;border:3px solid #fff;box-shadow:0 2px 8px rgba(42,37,32,.3);">${cluster.getChildCount()}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 20],
        }),
    });
    // Les types du plugin v2 et ceux de Leaflet ne sont pas structurellement
    // identiques ; à l'exécution, le groupe est bien une couche Leaflet.
    carte.addLayer(groupe as unknown as L.Layer);

    carte.on("movestart", () => {
      if (!deplacementInterne.current && boutonZoneRef.current) {
        boutonZoneRef.current.style.display = "inline-flex";
      }
    });
    carte.on("moveend", () => {
      deplacementInterne.current = false;
    });

    carteRef.current = carte;
    groupeRef.current = groupe;

    return () => {
      // Interrompt les animations avant destruction : sinon Leaflet lit la
      // position d'un repère déjà retiré du document.
      carte.stop();
      groupe.clearLayers();
      carte.remove();
      carteRef.current = null;
      groupeRef.current = null;
      marqueursRef.current.clear();
    };
  }, []);

  // Marqueurs synchronisés avec les résultats filtrés.
  useEffect(() => {
    const carte = carteRef.current;
    const groupe = groupeRef.current;
    if (!carte || !groupe) return;

    groupe.clearLayers();
    marqueursRef.current.clear();

    for (const p of localises) {
      const marqueur = L.marker([p.latitude!, p.longitude!], {
        icon: iconePastille(p, selectionRef.current === p.id),
      });
      marqueur.on("click", () => {
        onSelectionRef.current(p.id);
        const index = localises.findIndex((x) => x.id === p.id);
        if (index >= 0) emblaApi?.scrollTo(index);
      });
      marqueursRef.current.set(p.id, marqueur);
      groupe.addLayer(marqueur);
    }

    if (localises.length) {
      deplacementInterne.current = true;
      const bornes = L.latLngBounds(localises.map((p) => [p.latitude!, p.longitude!] as [number, number]));
      carte.fitBounds(bornes, { padding: [50, 50], maxZoom: 12, animate: false });
    }
    if (boutonZoneRef.current) boutonZoneRef.current.style.display = "none";
  }, [localises, emblaApi]);

  // Repère sélectionné : style + centrage.
  useEffect(() => {
    for (const p of localises) {
      const marqueur = marqueursRef.current.get(p.id);
      if (!marqueur) continue;
      const actif = selectionId === p.id;
      marqueur.setIcon(iconePastille(p, actif));
      marqueur.setZIndexOffset(actif ? 1000 : 0);
    }
    if (selectionId) {
      const p = localises.find((x) => x.id === selectionId);
      if (p && carteRef.current) {
        deplacementInterne.current = true;
        carteRef.current.panTo([p.latitude!, p.longitude!], { animate: false });
      }
    }
  }, [selectionId, localises]);

  return (
    <div className="relative flex h-full min-h-[420px] flex-col">
      {/* En-tête compact : catégorie, lieu, filtres */}
      <div className="flex items-center gap-2 border-b border-border bg-card px-3 py-2.5">
        <button
          type="button"
          onClick={onRetour}
          aria-label="Retour à la liste"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-secondary/60"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate font-sans text-sm font-semibold text-foreground">{categorieNom}</p>
          <p className="flex items-center gap-1 truncate font-sans text-xs text-muted-foreground">
            <MapPin size={11} />
            {lieuLabel ?? "France entière"}
          </p>
        </div>
        <button
          type="button"
          onClick={onOuvrirFiltres}
          className="relative flex h-11 items-center gap-2 rounded-full border border-border px-4 font-sans text-sm text-foreground hover:border-or-riche"
        >
          <SlidersHorizontal size={16} />
          Filtres
          {nbFiltres > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-or-riche px-1 font-sans text-[11px] text-white">
              {nbFiltres}
            </span>
          )}
        </button>
      </div>

      <div className="relative flex-1">
        <div ref={conteneurRef} className="absolute inset-0" />

        <button
          ref={boutonZoneRef}
          type="button"
          style={{ display: "none" }}
          onClick={() => {
            const centre = carteRef.current?.getCenter();
            if (centre) onRechercherZone({ lat: centre.lat, lng: centre.lng });
            if (boutonZoneRef.current) boutonZoneRef.current.style.display = "none";
          }}
          className="absolute left-1/2 top-4 z-[1000] -translate-x-1/2 items-center gap-2 rounded-full bg-card px-4 py-2.5 font-sans text-sm font-semibold text-foreground shadow-elevated"
        >
          <Search size={15} />
          Rechercher dans cette zone
        </button>

        {localises.length === 0 && (
          <p className="absolute inset-x-4 top-4 z-[1000] rounded-lg bg-card/95 px-4 py-3 text-center font-sans text-sm text-muted-foreground">
            Aucune fiche géolocalisée pour ces critères.
          </p>
        )}
      </div>

      {/* Carrousel synchronisé avec les repères */}
      {localises.length > 0 && (
        <div className="border-t border-border bg-card py-3">
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex gap-3 px-3">
              {localises.map((p, index) => {
                const photo = p.photo_principale_url ?? p.urls_galerie?.[0];
                const prix = formatPrix(p.prix_depart);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelection(p.id);
                      emblaApi?.scrollTo(index);
                    }}
                    className={`flex w-[240px] shrink-0 gap-3 rounded-xl border p-2 text-left transition-colors ${
                      selectionId === p.id
                        ? "border-or-riche bg-secondary/40"
                        : "border-border bg-card"
                    }`}
                  >
                    {photo ? (
                      <img
                        src={getImageUrl(photo, "vignette")}
                        alt={p.nom_commercial}
                        loading="lazy"
                        className="h-[72px] w-[72px] shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="h-[72px] w-[72px] shrink-0 rounded-lg bg-secondary/40" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-sans text-sm font-semibold text-foreground">
                        {p.nom_commercial}
                      </p>
                      <p className="truncate font-sans text-xs text-muted-foreground">{p.ville}</p>
                      {p.note_moyenne != null && p.note_moyenne > 0 && (p.nombre_avis ?? 0) > 0 && (
                        <p className="mt-0.5 flex items-center gap-1 font-sans text-xs text-foreground">
                          <Star size={11} className="fill-primary text-primary" />
                          {p.note_moyenne.toFixed(1).replace(".", ",")} ({p.nombre_avis})
                        </p>
                      )}
                      {prix && <p className="mt-0.5 font-sans text-xs text-foreground">Dès {prix}</p>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
