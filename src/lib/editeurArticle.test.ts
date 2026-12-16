import { Editor } from "@tiptap/core";
import {
  affichageIdentique,
  compterMots,
  extensionsEditeurArticle,
  markdownDepuisEditeur,
  markdownVersEditeur,
  nettoyerHtmlColle,
  normaliserUrlLien,
} from "./editeurArticle";
import { OPTIONS_MARKDOWN_ARTICLE, parseMarkdown, renderInlineHtml, renderInlineHtmlAvecLiens } from "./markdown";

function allerRetour(md: string): string {
  const editor = new Editor({
    extensions: extensionsEditeurArticle(),
    content: markdownVersEditeur(md),
    contentType: "markdown",
  });
  const sortie = markdownDepuisEditeur(editor.getMarkdown());
  editor.destroy();
  return sortie;
}

function depuisHtmlColle(html: string): string {
  const editor = new Editor({ extensions: extensionsEditeurArticle(), content: nettoyerHtmlColle(html) });
  const sortie = markdownDepuisEditeur(editor.getMarkdown());
  editor.destroy();
  return sortie;
}

const ARTICLE = [
  "Un paragraphe avec **gras** et *italique*.",
  "",
  "## Titre de section",
  "",
  "### Sous-titre",
  "",
  "> Une citation à mettre en avant",
  "",
  "- Premier élément",
  "- Second élément",
  "",
  "1. Étape une",
  "2. Étape deux",
  "",
  "---",
  "",
  'Un [lien](https://lesnoces.net/blog) et un [lien externe](https://example.com){target="_blank"}.',
].join("\n");

describe("éditeur d'article : le contenu reste du Markdown", () => {
  it("relit et réécrit un article sans en changer une lettre", () => {
    expect(allerRetour(ARTICLE)).toBe(ARTICLE);
  });

  it("n'écrit pas de barre oblique d'échappement, que la page publique afficherait", () => {
    expect(allerRetour("Monsieur et Madame [Nom des parents] vous invitent.")).toBe(
      "Monsieur et Madame [Nom des parents] vous invitent.",
    );
  });

  it("signale un article que l'éditeur visuel réécrirait (titre de niveau 1)", () => {
    const md = "# Grand titre\n\nTexte.";
    expect(affichageIdentique(md, allerRetour(md))).toBe(false);
    expect(affichageIdentique(ARTICLE, allerRetour(ARTICLE))).toBe(true);
  });

  it("n'accepte ni H1 ni soulignement, barré ou code", () => {
    const noms = new Editor({ extensions: extensionsEditeurArticle() }).schema;
    expect(Object.keys(noms.marks).sort()).toEqual(["bold", "italic", "link"]);
    expect(depuisHtmlColle("<h1>Titre</h1>")).toBe("## Titre");
  });
});

describe("collage depuis Google Docs / Word", () => {
  it("garde titres, gras, italique, listes et liens, sans les styles", () => {
    const html =
      '<b style="font-weight:normal" id="docs-internal-guid-1">' +
      '<h2 style="color:#ff0000;font-family:Arial"><span style="font-size:20pt;color:#ff0000">Titre</span></h2>' +
      '<p style="margin:0"><span style="font-weight:700;color:#00f">Gras</span> et <span style="font-style:italic;font-size:30pt">italique</span> ' +
      'et <a href="https://example.com" style="color:red"><span style="text-decoration:underline">un lien</span></a></p>' +
      "<ul><li><p><span>Un</span></p></li><li><p><span>Deux</span></p></li></ul>" +
      "<ol><li><p>Premier</p></li></ol></b>";
    expect(depuisHtmlColle(html)).toBe(
      ["## Titre", "", "**Gras** et *italique* et [un lien](https://example.com)", "", "- Un", "- Deux", "", "1. Premier"].join("\n"),
    );
  });

  it("reconstitue les listes de Word", () => {
    const html =
      '<p class="MsoListParagraph" style="mso-list:l0 level1 lfo1"><span style="mso-list:Ignore">·<span>&nbsp;&nbsp;</span></span>Un</p>' +
      '<p class="MsoListParagraph" style="mso-list:l0 level1 lfo1"><span style="mso-list:Ignore">·<span>&nbsp;&nbsp;</span></span><b>Deux</b></p>' +
      "<p>Suite</p>" +
      '<p class="MsoListParagraph" style="mso-list:l1 level1 lfo2"><span style="mso-list:Ignore">1.<span>&nbsp;</span></span>Premier</p>';
    expect(depuisHtmlColle(html)).toBe(["- Un", "- **Deux**", "", "Suite", "", "1. Premier"].join("\n"));
  });
});

describe("affichage public", () => {
  it("les listes numérotées et les liens ne valent que pour les articles", () => {
    expect(parseMarkdown("1. Un\n2. Deux")).toEqual([{ type: "p", text: "1. Un 2. Deux" }]);
    expect(parseMarkdown("1. Un\n2. Deux", OPTIONS_MARKDOWN_ARTICLE)).toEqual([
      { type: "ol", items: ["Un", "Deux"], debut: 1 },
    ]);
    expect(renderInlineHtml("[a](https://x.fr)")).toBe("[a](https://x.fr)");
  });

  it("affiche un lien, avec nouvel onglet si demandé, et refuse les adresses dangereuses", () => {
    expect(renderInlineHtmlAvecLiens("Voir [**ici**](https://x.fr/a?b=1&c=2)")).toBe(
      'Voir <a href="https://x.fr/a?b=1&amp;c=2"><strong>ici</strong></a>',
    );
    expect(renderInlineHtmlAvecLiens('[a](/blog){target="_blank"}')).toBe(
      '<a href="/blog" target="_blank" rel="noopener noreferrer">a</a>',
    );
    expect(renderInlineHtmlAvecLiens("[a](javascript:alert(1))")).not.toContain("<a");
    expect(renderInlineHtmlAvecLiens('[a](https://x.fr/"onmouseover="x)')).not.toContain('"onmouseover');
  });
});

describe("outils", () => {
  it("compte les mots sans la syntaxe", () => {
    expect(compterMots("## Titre de section\n\n- **Un** [lien](https://x.fr)\n\n---")).toBe(5);
    expect(compterMots("")).toBe(0);
  });

  it("complète ou refuse une adresse de lien", () => {
    expect(normaliserUrlLien("lesnoces.net/blog")).toBe("https://lesnoces.net/blog");
    expect(normaliserUrlLien("/blog")).toBe("/blog");
    expect(normaliserUrlLien("contact@lesnoces.net")).toBe("mailto:contact@lesnoces.net");
    expect(normaliserUrlLien("javascript:alert(1)")).toBeNull();
    expect(normaliserUrlLien("  ")).toBeNull();
  });
});
