import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/images";
import { supabase } from "@/integrations/supabase/client";

// Règle absolue : aucune photo recadrée ni déformée. Toutes les images sont en
// object-contain ; le cadrage ne vient jamais du serveur (resize=contain).

interface Props {
  prestataireId?: string;
  photoUrl: string | null;
  galerie: string[];
  nom: string;
  /** Nombre maximum de photos affichées (formule Standard). */
  maxPhotos?: number;
}

interface Dimensions {
  largeur: number;
  hauteur: number;
}

const HAUTEUR_VIGNETTE = 110;

/** Repli sans dimensions stockées : le fichier reçu n'est jamais agrandi par le serveur. */
function plafonnerALaTailleRecue(e: React.SyntheticEvent<HTMLImageElement>) {
  const img = e.currentTarget;
  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
    img.style.maxWidth = `${img.naturalWidth}px`;
    img.style.maxHeight = `${img.naturalHeight}px`;
  }
}
const MAX_POINTS = 7;

/** Dimensions natives connues des photos de la fiche (vide tant qu'elles ne sont pas mesurées). */
function useDimensionsPhotos(prestataireId: string | undefined) {
  const [dimensions, setDimensions] = useState<Record<string, Dimensions>>({});
  // Tant que la réponse n'est pas arrivée, le bandeau de vignettes garde sa place
  // mais reste vide : les vignettes apparaissent directement à leur largeur finale.
  const [pretes, setPretes] = useState(!prestataireId);

  useEffect(() => {
    if (!prestataireId) {
      setPretes(true);
      return;
    }
    let actif = true;
    supabase
      .from("prestataires_photos_dimensions")
      .select("url, largeur, hauteur")
      .eq("prestataire_id", prestataireId)
      .then(({ data }) => {
        if (!actif) return;
        setPretes(true);
        if (!data) return;
        const map: Record<string, Dimensions> = {};
        for (const d of data) {
          if (d.largeur && d.hauteur) map[d.url] = { largeur: d.largeur, hauteur: d.hauteur };
        }
        setDimensions(map);
      });
    return () => {
      actif = false;
    };
  }, [prestataireId]);

  return { dimensions, pretes };
}

export default function FicheGalerie({ prestataireId, photoUrl, galerie, nom, maxPhotos }: Props) {
  const photos = useMemo(() => {
    const dedup = Array.from(new Set([photoUrl, ...galerie].filter(Boolean) as string[]));
    return maxPhotos ? dedup.slice(0, maxPhotos) : dedup;
  }, [photoUrl, galerie, maxPhotos]);
  const total = photos.length;

  const { dimensions, pretes } = useDimensionsPhotos(prestataireId);
  const [current, setCurrent] = useState(0); // photo de la scène (ordinateur)
  const [slide, setSlide] = useState(0); // photo visible du carrousel (mobile)
  const [lightbox, setLightbox] = useState<number | null>(null);

  const bandeauRef = useRef<HTMLDivElement>(null);
  const carrouselRef = useRef<HTMLDivElement>(null);
  const fermerRef = useRef<HTMLButtonElement>(null);
  const retourFocusRef = useRef<HTMLElement | null>(null);
  const [debord, setDebord] = useState({ gauche: false, droite: false });

  // ── Bandeau de vignettes : flèches seulement si le contenu déborde ────────
  const mesurerBandeau = useCallback(() => {
    const el = bandeauRef.current;
    if (!el) return;
    setDebord({
      gauche: el.scrollLeft > 4,
      droite: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const el = bandeauRef.current;
    if (!el) return;
    mesurerBandeau();
    const observer = new ResizeObserver(mesurerBandeau);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mesurerBandeau, total, dimensions, pretes]);

  const defilerBandeau = (sens: 1 | -1) => {
    const el = bandeauRef.current;
    if (el) el.scrollBy({ left: sens * el.clientWidth * 0.8, behavior: "smooth" });
  };

  // ── Carrousel mobile ──────────────────────────────────────────────────────
  const surDefilementCarrousel = () => {
    const el = carrouselRef.current;
    if (!el || el.clientWidth === 0) return;
    setSlide(Math.min(total - 1, Math.max(0, Math.round(el.scrollLeft / el.clientWidth))));
  };

  const allerAuSlide = (index: number) => {
    const el = carrouselRef.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  };

  // ── Lightbox : clavier, focus, défilement de la page bloqué ───────────────
  const ouvrirLightbox = (index: number) => {
    retourFocusRef.current = document.activeElement as HTMLElement | null;
    setLightbox(index);
  };
  const fermerLightbox = useCallback(() => {
    setLightbox(null);
    retourFocusRef.current?.focus?.();
  }, []);

  const ouverte = lightbox !== null;
  useEffect(() => {
    if (!ouverte) return;
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermerLightbox();
      else if (e.key === "ArrowLeft") setLightbox((i) => (i === null ? i : (i - 1 + total) % total));
      else if (e.key === "ArrowRight") setLightbox((i) => (i === null ? i : (i + 1) % total));
    };
    document.addEventListener("keydown", surTouche);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    fermerRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", surTouche);
      document.body.style.overflow = overflow;
    };
  }, [ouverte, total, fermerLightbox]);

  if (total === 0) {
    return (
      <div className="aspect-[16/9] md:aspect-[2/1] bg-secondary/30 rounded-xl flex items-center justify-center">
        <span className="text-muted-foreground text-sm">Aucune photo</span>
      </div>
    );
  }

  const actif = Math.min(current, total - 1);
  // width/height réservent la place ; max-width/max-height interdisent d'agrandir
  // une petite photo au-delà de sa taille réelle (object-contain la centre).
  const attributsTaille = (url: string) => {
    const d = dimensions[url];
    return d
      ? { width: d.largeur, height: d.hauteur, style: { maxWidth: d.largeur, maxHeight: d.hauteur } }
      : { onLoad: plafonnerALaTailleRecue };
  };

  // Points de position : fenêtre glissante quand il y a beaucoup de photos.
  const debutPoints = Math.max(0, Math.min(slide - Math.floor(MAX_POINTS / 2), total - MAX_POINTS));
  const points = Array.from({ length: Math.min(total, MAX_POINTS) }, (_, i) => debutPoints + i);

  const sansBarre = "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden";
  const boutonRond =
    "flex h-11 w-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-md transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <>
      {/* ── Mobile : carrousel 4/3 pleine largeur ─────────────────────────── */}
      <div className="md:hidden -mx-4">
        <div className="relative">
          <div
            ref={carrouselRef}
            onScroll={surDefilementCarrousel}
            className={cn(
              "flex aspect-[4/3] w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain bg-galerie-fond",
              sansBarre,
            )}
          >
            {photos.map((url, i) => (
              <button
                key={url}
                type="button"
                onClick={() => ouvrirLightbox(i)}
                aria-label={`Agrandir la photo ${i + 1} sur ${total}`}
                className="flex h-full w-full shrink-0 snap-center items-center justify-center"
              >
                <img
                  src={getImageUrl(url, "cover")}
                  alt={`${nom} - photo ${i + 1}`}
                  {...attributsTaille(url)}
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  decoding="async"
                  className="h-full w-full object-contain"
                />
              </button>
            ))}
          </div>

          {total > 1 && (
            <>
              <div
                aria-live="polite"
                className="pointer-events-none absolute right-3 top-3 rounded-full bg-foreground/70 px-2.5 py-1 font-sans text-xs font-medium text-background"
              >
                {slide + 1} / {total}
              </div>
              {slide < total - 1 && (
                <button
                  type="button"
                  onClick={() => allerAuSlide(slide + 1)}
                  aria-label="Photo suivante"
                  className={cn(boutonRond, "absolute right-3 top-1/2 -translate-y-1/2")}
                >
                  <ChevronRight size={22} />
                </button>
              )}
            </>
          )}
        </div>

        {total > 1 && (
          <div aria-hidden className="mt-3 flex items-center justify-center gap-1.5">
            {points.map((i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  i === slide ? "w-4 bg-galerie-contour" : "w-1.5 bg-galerie-contour/25",
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Ordinateur : scène + bandeau de vignettes ─────────────────────── */}
      <div className="hidden md:block">
        <button
          type="button"
          onClick={() => ouvrirLightbox(actif)}
          aria-label={`Agrandir la photo ${actif + 1} sur ${total}`}
          className="flex h-[460px] w-full cursor-zoom-in items-center justify-center overflow-hidden rounded-xl bg-galerie-fond focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <img
            key={photos[actif]}
            src={getImageUrl(photos[actif], "cover")}
            alt={`${nom} - photo ${actif + 1}`}
            {...attributsTaille(photos[actif])}
            loading={actif === 0 ? "eager" : "lazy"}
            fetchPriority={actif === 0 ? "high" : undefined}
            decoding="async"
            className="h-full w-full object-contain"
          />
        </button>

        {total > 1 && (
          <div className="relative mt-2" style={{ minHeight: HAUTEUR_VIGNETTE }}>
            <div
              ref={bandeauRef}
              onScroll={mesurerBandeau}
              className={cn("flex snap-x gap-2 overflow-x-auto scroll-smooth", sansBarre)}
            >
              {pretes && photos.map((url, i) => {
                const d = dimensions[url];
                return (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Photo ${i + 1} sur ${total}`}
                    aria-current={i === actif ? "true" : undefined}
                    style={{
                      height: HAUTEUR_VIGNETTE,
                      width: d ? Math.round((HAUTEUR_VIGNETTE * d.largeur) / d.hauteur) : undefined,
                    }}
                    className="relative flex shrink-0 snap-start items-center justify-center overflow-hidden rounded-md bg-galerie-fond focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <img
                      src={getImageUrl(url, "vignette")}
                      alt=""
                      {...(d
                        ? { width: d.largeur, height: d.hauteur, style: { maxWidth: d.largeur, maxHeight: d.hauteur } }
                        : {})}
                      loading="lazy"
                      decoding="async"
                      onLoad={mesurerBandeau}
                      className={cn("h-full object-contain", d ? "w-full" : "w-auto max-w-none")}
                    />
                    {i === actif && (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-0 rounded-md border-[3px] border-galerie-contour"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {debord.gauche && (
              <button
                type="button"
                onClick={() => defilerBandeau(-1)}
                aria-label="Vignettes précédentes"
                className={cn(boutonRond, "absolute left-2 top-1/2 -translate-y-1/2")}
              >
                <ChevronLeft size={22} />
              </button>
            )}
            {debord.droite && (
              <button
                type="button"
                onClick={() => defilerBandeau(1)}
                aria-label="Vignettes suivantes"
                className={cn(boutonRond, "absolute right-2 top-1/2 -translate-y-1/2")}
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Lightbox ──────────────────────────────────────────────────────── */}
      {lightbox !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photos de ${nom}`}
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={fermerLightbox}
        >
          <button
            ref={fermerRef}
            type="button"
            onClick={fermerLightbox}
            aria-label="Fermer"
            className="absolute top-4 right-4 flex h-11 w-11 items-center justify-center text-white/80 hover:text-white"
          >
            <X size={28} />
          </button>
          {total > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((lightbox - 1 + total) % total);
              }}
              aria-label="Photo précédente"
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-white/80 hover:text-white"
            >
              <ChevronLeft size={32} />
            </button>
          )}
          <img
            key={photos[lightbox]}
            src={getImageUrl(photos[lightbox], "full")}
            alt={`${nom} - photo ${lightbox + 1}`}
            loading="eager"
            decoding="async"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[90vw] object-contain"
          />
          {total > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((lightbox + 1) % total);
              }}
              aria-label="Photo suivante"
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center text-white/80 hover:text-white"
            >
              <ChevronRight size={32} />
            </button>
          )}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">
            {lightbox + 1} / {total}
          </div>
        </div>
      )}
    </>
  );
}
