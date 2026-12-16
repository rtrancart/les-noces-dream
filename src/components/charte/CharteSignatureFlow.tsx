import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ShieldCheck, FileSignature, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ChartVersion {
  id: string;
  numero_version: string;
  titre: string;
  contenu_html: string;
  contenu_hash: string;
  entree_en_vigueur_le: string;
}

interface ArticleSection {
  num: number;
  title: string;
  titre: string;
  /** Intitulé complet du titre d'origine (mode fallback sans data-article). */
  heading?: string;
  /** Numéro d'article tel qu'écrit dans la Charte (mode fallback). */
  articleNum?: number;
  html: string;
}


export function parseCharte(html: string): { articles: ArticleSection[]; engagementsTitles: string[] } {
  if (typeof window === "undefined") return { articles: [], engagementsTitles: [] };
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${html}</div>`, "text/html");

  const articles: ArticleSection[] = [];
  doc.querySelectorAll("section[data-article]").forEach((el) => {
    const num = parseInt(el.getAttribute("data-article") || "0", 10);
    if (!num) return;
    articles.push({
      num,
      title: el.getAttribute("data-title") || `Article ${num}`,
      titre: el.getAttribute("data-titre") || "",
      html: el.innerHTML,
    });
  });
  articles.sort((a, b) => a.num - b.num);

  // Fallback : contenu sans balisage <section data-article> (Charte importée
  // depuis un document bureautique). On découpe sur les titres h2/h3.
  if (articles.length === 0) {
    let root: Element = doc.body;
    // Déballe les conteneurs uniques (div wrapper, body importé…)
    while (root.children.length === 1 && /^(DIV|BODY|ARTICLE|MAIN)$/.test(root.children[0].tagName)) {
      root = root.children[0];
    }
    const nodes = Array.from(root.children);

    let current: ArticleSection | null = null;
    let counter = 0;
    const preamble: string[] = [];

    const isHeading = (t: string) => t === "H2" || t === "H3";

    for (const node of nodes) {
      const tag = node.tagName;
      if (tag === "H1") continue;
      if (isHeading(tag)) {
        const text = (node.textContent || "").replace(/\s+/g, " ").trim();
        if (!text) continue;
        const m = text.match(/^Article\s+(\d+)\s*[—–-]?\s*(.*)$/i);
        counter += 1;
        current = {
          num: counter,
          title: m ? m[2] || `Article ${m[1]}` : text,
          titre: "",
          heading: text,
          articleNum: m ? parseInt(m[1], 10) : undefined,
          html: "",
        };
        articles.push(current);
        continue;
      }
      if (current) current.html += node.outerHTML;
      else preamble.push(node.outerHTML);
    }


    if (preamble.length && articles.length) {
      articles[0].html = preamble.join("") + articles[0].html;
    }
  }

  const engagementsTitles = articles
    .filter((a) => (a.articleNum ?? a.num) <= 6 && (a.articleNum !== undefined || a.heading === undefined))
    .map((a) => a.title);

  return { articles, engagementsTitles };
}


const COUNTDOWN_SECONDS = 0;

export interface CharteSignatureFlowProps {
  /** "inscription" : tunnel d'onboarding presta nouvellement inscrit.
   *  "resignature" : presta existant signant une nouvelle version. */
  mode: "inscription" | "resignature";
  /** Appelé après signature réussie. Doit gérer la suite (update profile, redirection). */
  onSigned: () => Promise<void> | void;
  /** Permet ou non au presta de reporter la signature. */
  allowReportLater?: boolean;
}

export function CharteSignatureFlow({ mode, onSigned, allowReportLater = false }: CharteSignatureFlowProps) {
  const navigate = useNavigate();
  const [charte, setCharte] = useState<ChartVersion | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [signed, setSigned] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [step, setStep] = useState(-1);
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { articles, engagementsTitles } = useMemo(
    () => parseCharte(charte?.contenu_html || ""),
    [charte?.contenu_html]
  );

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("chartes_versions")
        .select("id, numero_version, titre, contenu_html, contenu_hash, entree_en_vigueur_le")
        .is("archivee_le", null)
        .maybeSingle();
      if (error || !data) {
        toast.error("Aucune version de Charte active.");
      } else {
        setCharte(data);
      }
      setLoading(false);
    })();
  }, []);

  const isArticleStep = step >= 0 && step < articles.length;
  useEffect(() => {
    if (!isArticleStep) return;
    setCountdown(COUNTDOWN_SECONDS);
    const interval = setInterval(() => {
      setCountdown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    scrollRef.current?.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    return () => clearInterval(interval);
  }, [step, isArticleStep]);

  const handleSign = async () => {
    if (!accepted) {
      toast.error("Vous devez confirmer avoir lu la Charte.");
      return;
    }
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("sign-charte", { body: {} });
      if (error) {
        const ctx: any = (error as any).context;
        try {
          const text = ctx ? await ctx.text() : null;
          const parsed = text ? JSON.parse(text) : null;
          if (parsed?.code === "archive_locked") {
            navigate(`/reactivation?pid=${parsed.prestataire_id}`, { replace: true });
            return;
          }
        } catch {
          /* ignore */
        }
        throw error;
      }
      if (data?.already_signed) {
        toast.info("Vous avez déjà signé la Charte.");
      } else {
        toast.success("Charte signée. Votre certificat va vous parvenir par email.");
      }
      setSigned(true);
      await onSigned();
    } catch (e: any) {
      toast.error(e.message ?? "Erreur lors de la signature.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportLater = () => {
    toast.info("Vous pouvez signer la Charte à tout moment depuis votre espace.");
    navigate(mode === "inscription" ? "/espace-pro?welcome=1" : "/espace-pro");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (signed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4 py-12">
        <Card className="w-full max-w-lg p-10 text-center space-y-5">
          <ShieldCheck className="h-14 w-14 text-primary mx-auto" />
          <h1 className="font-serif text-3xl">Merci, votre signature est enregistrée.</h1>
          <p className="font-sans text-muted-foreground">
            Votre certificat de signature est en cours de génération.
            Vous le recevrez par email dans quelques instants.
          </p>
          <Button onClick={() => navigate(mode === "inscription" ? "/espace-pro?welcome=1" : "/espace-pro")} className="mt-4">
            Accéder à mon espace prestataire
          </Button>
        </Card>
      </div>
    );
  }

  if (!charte || articles.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="p-8 text-center max-w-md space-y-5">
          <p className="font-sans text-muted-foreground">
            La Charte n'est pas disponible pour le moment. Vous pourrez la signer
            plus tard depuis votre espace.
          </p>
          <Button onClick={() => navigate("/espace-pro")} size="lg">
            J'accède à mon espace
          </Button>
        </Card>

      </div>
    );
  }

  const totalSteps = articles.length;
  const isIntro = step === -1;
  const isFinal = step === articles.length;

  const ProgressBar = () => (
    <div className="flex gap-1 w-full" aria-label={`Progression : article ${step + 1} sur ${totalSteps}`}>
      {Array.from({ length: totalSteps }).map((_, i) => {
        const state = i < step ? "done" : i === step ? "current" : "upcoming";
        return (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              state === "current" && "bg-primary",
              state === "done" && "bg-[#E8D9B8]",
              state === "upcoming" && "bg-muted"
            )}
          />
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {isIntro && (
          <Card className="p-8 md:p-12 space-y-6">
            <header className="text-center space-y-3">
              <FileSignature className="h-10 w-10 text-primary mx-auto" />
              <h1 className="font-serif text-3xl md:text-4xl">{charte.titre}</h1>
            </header>

            <div className="bg-[#FBF6EB] border border-[#E8D9B8] rounded-lg p-6 space-y-3">
              <h2 className="font-serif text-xl">Les 6 engagements en bref</h2>
              <ol className="font-sans text-[15px] leading-relaxed space-y-2 list-decimal list-inside">
                {engagementsTitles.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ol>
            </div>

            <p className="font-sans text-sm text-muted-foreground">
              La Charte se compose de <strong>{totalSteps} articles</strong> organisés en trois titres.
              Vous allez les parcourir un par un. Prenez le temps de tout lire :
              votre signature engage votre responsabilité contractuelle.
            </p>

            <div className="flex flex-col gap-3 pt-2">
              <Button onClick={() => setStep(0)} size="lg" className="w-full">
                Commencer la lecture
              </Button>
              {allowReportLater && (
                <button
                  onClick={handleReportLater}
                  className="font-sans text-sm text-[#1F4E5F] hover:underline self-center"
                >
                  J'accède tout de suite à mon espace, je signerai la Charte Qualité plus tard
                </button>
              )}
            </div>
          </Card>
        )}

        {isArticleStep && (
          <Card className="p-6 md:p-10 space-y-6">
            <div className="space-y-2">
              {articles[step].titre && (
                <p className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  {articles[step].titre}
                </p>
              )}
              <h2 className="font-serif text-2xl md:text-3xl">
                {articles[step].heading
                  ? articles[step].heading
                  : `Article ${articles[step].num} — ${articles[step].title}`}
              </h2>

              <ProgressBar />
              <p className="font-sans text-xs text-muted-foreground text-right">
                {step + 1} / {totalSteps}
              </p>
            </div>

            <div
              ref={scrollRef}
              className="prose prose-base md:prose-lg max-w-none font-sans text-[18px] leading-relaxed"
              style={{ lineHeight: 1.6 }}
              dangerouslySetInnerHTML={{
                __html: articles[step].html.replace(/^\s*<h3[^>]*>[\s\S]*?<\/h3>/i, ""),
              }}
            />

            <div className="flex items-center justify-between pt-4 border-t border-border">
              <Button
                variant="ghost"
                onClick={() => setStep((s) => Math.max(-1, s - 1))}
                className="font-sans"
              >
                <ChevronLeft className="h-4 w-4 mr-1" />
                {step === 0 ? "Introduction" : "Article précédent"}
              </Button>

              <Button
                onClick={() => setStep((s) => s + 1)}
                disabled={countdown > 0}
                size="lg"
              >
                {countdown > 0 ? (
                  <>Patientez ({countdown})</>
                ) : (
                  <>
                    {step === totalSteps - 1 ? "Signer la Charte Qualité" : "Article suivant"}
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </Button>
            </div>
          </Card>
        )}

        {isFinal && (
          <Card className="p-8 md:p-12 space-y-6">
            <header className="text-center space-y-3">
              <ShieldCheck className="h-12 w-12 text-primary mx-auto" />
              <h1 className="font-serif text-3xl">Signer la Charte Qualité de LesNoces.net</h1>
              <p className="font-sans text-sm text-muted-foreground">
                Vous avez parcouru les <strong>{totalSteps} articles</strong> de la Charte Qualité.
              </p>
            </header>

            <div className="bg-[#FBF6EB] border border-[#E8D9B8] rounded-lg p-5">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={accepted}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-primary"
                />
                <span className="font-sans text-sm">
                  J'ai lu intégralement la Charte Qualité et j'en accepte sans réserve
                  l'ensemble des stipulations. Je comprends que ma signature électronique
                  a la même valeur qu'une signature manuscrite (art. 1366 du Code civil).
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                onClick={handleSign}
                disabled={!accepted || submitting}
                size="lg"
                className="w-full"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Je signe la Charte Qualité de LesNoces.net
              </Button>
              {allowReportLater && (
                <button
                  onClick={handleReportLater}
                  className="font-sans text-sm text-[#1F4E5F] hover:underline self-center"
                >
                  J'accède tout de suite à mon espace, je signerai la Charte Qualité plus tard
                </button>
              )}
            </div>

            <p className="text-xs text-muted-foreground text-center">
              Votre adresse IP, navigateur et horodatage seront enregistrés comme preuve.
            </p>

            <div className="text-center pt-2">
              <button
                onClick={() => setStep(totalSteps - 1)}
                className="font-sans text-xs text-muted-foreground hover:text-foreground inline-flex items-center"
              >
                <ChevronLeft className="h-3 w-3 mr-1" />
                Revenir au dernier article
              </button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
