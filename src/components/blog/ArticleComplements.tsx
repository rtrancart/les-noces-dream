import { Link } from "react-router-dom";
import { ArrowUpRight, BadgeCheck, MapPin, Star } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { getImageUrl } from "@/lib/images";

export interface ArticleFaqItem {
  question: string;
  reponse: string;
}

export interface ArticlePrestataire {
  id: string;
  slug: string;
  nom_commercial: string;
  ville: string | null;
  region: string | null;
  photo_principale_url: string | null;
  note_moyenne: number | null;
  nombre_avis: number | null;
  prix_depart: number | null;
  est_premium: boolean | null;
  est_verifie: boolean | null;
}

export function ArticleFaq({ faq }: { faq: ArticleFaqItem[] }) {
  if (!faq.length) return null;
  return (
    <section aria-labelledby="article-faq-titre" className="mt-16 border-t border-border pt-12">
      <h2 id="article-faq-titre" className="mb-8 font-serif text-3xl font-normal italic md:text-4xl">
        Questions fréquentes
      </h2>
      <Accordion type="single" collapsible>
        {faq.map((item, index) => (
          <AccordionItem key={index} value={`question-${index}`} className="border-border">
            <AccordionTrigger className="gap-6 py-6 text-left font-serif text-lg font-normal hover:text-or-riche hover:no-underline [&>svg]:text-or-riche">
              {item.question}
            </AccordionTrigger>
            <AccordionContent className="whitespace-pre-line pb-6 pr-8 font-sans text-sm leading-relaxed text-gris-cachemire">
              {item.reponse}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}

const euros = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export function ArticlePrestataires({ prestataires }: { prestataires: ArticlePrestataire[] }) {
  if (!prestataires.length) return null;
  return (
    <section aria-labelledby="article-prestataires-titre" className="border-t border-border px-6 py-16 md:px-20 md:py-20">
      <div className="mx-auto max-w-[1120px]">
        <div className="mb-10">
          <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-gris-cachemire">Notre sélection</p>
          <h2 id="article-prestataires-titre" className="pr-20 font-serif text-3xl font-normal italic tracking-tight md:text-[42px]">
            Les adresses recommandées
          </h2>
        </div>
        <Carousel opts={{ align: "start", slidesToScroll: 1 }} aria-label="Prestataires recommandés" className="min-w-0">
          <CarouselContent className="-ml-6">
            {prestataires.map((p) => (
              <CarouselItem key={p.id} className="basis-[88%] pl-6 sm:basis-1/2 lg:basis-1/3">
                <Link to={`/prestataire/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-background transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-or-riche">
                  <div className="relative flex aspect-[4/3] items-center justify-center bg-muted/30">
                    {p.photo_principale_url ? (
                      <img src={getImageUrl(p.photo_principale_url, "cover")} alt={p.nom_commercial} loading="lazy" decoding="async" className="h-full w-full object-contain" />
                    ) : (
                      <span className="font-serif text-5xl text-or-riche/40" aria-hidden="true">{p.nom_commercial.charAt(0)}</span>
                    )}
                    {p.est_premium && <span className="absolute left-4 top-4 rounded-full bg-background px-3 py-1 text-[10px] uppercase tracking-widest text-or-riche">Premium</span>}
                  </div>
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <h3 className="flex items-center gap-2 font-serif text-xl leading-snug group-hover:text-or-riche">
                      {p.nom_commercial}
                      {p.est_verifie && <BadgeCheck aria-label="Prestataire vérifié" className="h-4 w-4 shrink-0 text-or-riche" />}
                    </h3>
                    {(p.ville || p.region) && <p className="mt-3 flex items-center gap-2 font-sans text-xs text-gris-cachemire"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />{p.ville || p.region}</p>}
                    {(p.nombre_avis ?? 0) > 0 && (p.note_moyenne ?? 0) > 0 && <p className="mt-3 flex items-center gap-2 font-sans text-xs"><Star className="h-3.5 w-3.5 text-or-riche" aria-hidden="true" />{p.note_moyenne.toLocaleString("fr-FR")} / 5 · {p.nombre_avis} avis</p>}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                      <span className="font-sans text-xs text-gris-cachemire">{p.prix_depart > 0 ? `À partir de ${euros.format(p.prix_depart)}` : ""}</span>
                      <span className="flex items-center gap-2 font-sans text-xs text-or-riche">Découvrir<ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                    </div>
                  </div>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious aria-label="Prestataires précédents" className="left-auto right-12 top-[-66px] translate-y-0 border-border text-or-riche" />
          <CarouselNext aria-label="Prestataires suivants" className="right-0 top-[-66px] translate-y-0 border-border text-or-riche" />
        </Carousel>
      </div>
    </section>
  );
}
