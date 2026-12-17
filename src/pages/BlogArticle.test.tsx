import { beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BlogArticle from "./BlogArticle";

const mocks = vi.hoisted(() => ({ article: {} as any, providers: [] as any[], from: vi.fn(), eq: vi.fn(), selection: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from } }));
vi.mock("@/contexts/PrerenderContext", () => ({ usePrerenderStatus: vi.fn() }));
vi.mock("@/components/SeoHead", () => ({ default: () => null }));
vi.mock("@/components/JsonLd", () => ({ default: ({ schema }: any) => <output data-testid="schemas">{JSON.stringify(schema)}</output> }));
vi.mock("@/components/ui/carousel", () => ({
  Carousel: ({ children }: any) => <div>{children}</div>,
  CarouselContent: ({ children }: any) => <div>{children}</div>,
  CarouselItem: ({ children }: any) => <div>{children}</div>,
  CarouselPrevious: () => null,
  CarouselNext: () => null,
}));

beforeEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.scrollTo = vi.fn();
  mocks.article = { id: "article", slug: "article", titre: "Article", contenu: "Texte.", faq: [], prestataires_lies: [] };
  mocks.providers = [];
  mocks.from.mockImplementation((table: string) => {
    const chain: any = {};
    for (const method of ["select", "eq", "in", "neq", "order"]) chain[method] = (...args: any[]) => {
      if (method === "eq") mocks.eq(...args);
      if (method === "select") mocks.selection(...args);
      return chain;
    };
    chain.maybeSingle = async () => ({ data: mocks.article });
    chain.limit = async () => ({ data: [] });
    chain.then = (resolve: any) => resolve({ data: table === "prestataires_public" ? mocks.providers : [], error: null });
    return chain;
  });
});
function open() {
  return render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
    <MemoryRouter initialEntries={["/blog/article"]}><Routes><Route path="/blog/:slug" element={<BlogArticle />} /></Routes></MemoryRouter>
  </QueryClientProvider>);
}

describe("Compléments des articles", () => {
  it("n'affiche pas de sections vides ni de FAQ structurée sans contenu", async () => {
    open();
    await screen.findByRole("heading", { name: "Article", level: 1 });
    expect(screen.queryByRole("heading", { name: "Questions fréquentes" })).toBeNull();
    expect(screen.queryByRole("heading", { name: "Les adresses recommandées" })).toBeNull();
    expect(screen.getByTestId("schemas").textContent).not.toContain('"FAQPage"');
    expect(mocks.from).not.toHaveBeenCalledWith("prestataires_public");
  });
  it("utilise uniquement les questions complètes pour la FAQ visible et structurée", async () => {
    mocks.article.faq = [{ question: "Quand réserver ?", reponse: "Un an avant." }, { question: "Vide", reponse: " " }];
    open();
    await screen.findByRole("button", { name: "Quand réserver ?" });
    expect(screen.queryByRole("button", { name: "Vide" })).toBeNull();
    const faq = JSON.parse(screen.getByTestId("schemas").textContent!).find((s: any) => s["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(1);
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe("Un an avant.");
  });
  it("respecte l'ordre éditorial sans doublons ni fiches absentes de la vue publique", async () => {
    mocks.article.prestataires_lies = ["b", "private", "a", "b"];
    mocks.providers = [{ id: "a", slug: "anna", nom_commercial: "Anna" }, { id: "b", slug: "bruno", nom_commercial: "Bruno" }];
    open();
    await screen.findByRole("heading", { name: "Les adresses recommandées" });
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Bruno", "Anna"]);
    expect(mocks.from).toHaveBeenCalledWith("prestataires_public");
    expect(mocks.eq).toHaveBeenCalledWith("statut", "actif");
    expect(screen.getByRole("link", { name: /Bruno/ })).toHaveAttribute("href", "/prestataire/bruno");
  });
  it("masque la sélection si aucune des fiches liées n'est publique", async () => {
    mocks.article.prestataires_lies = ["private"];
    open();
    await waitFor(() => expect(mocks.from).toHaveBeenCalledWith("prestataires_public"));
    await screen.findByRole("heading", { name: "Article", level: 1 });
    await waitFor(() => expect(screen.queryByText("Chargement de la sélection…")).toBeNull());
    expect(screen.queryByRole("heading", { name: "Les adresses recommandées" })).toBeNull();
  });
});
