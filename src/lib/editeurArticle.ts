// Conversion et réglages de l'éditeur visuel des articles (admin).
// Le contenu reste stocké en Markdown, dans le dialecte lu par src/lib/markdown.ts.
import type { Extensions } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown } from "@tiptap/markdown";
import { OPTIONS_MARKDOWN_ARTICLE, SUFFIXE_NOUVEL_ONGLET, parseMarkdown } from "@/lib/markdown";

// Porte l'option « nouvel onglet » à travers l'analyse Markdown (titre de lien réservé).
const TITRE_NOUVEL_ONGLET = "\u2197";

const LienArticle = Link.extend({
  parseMarkdown: (token, helpers) =>
    helpers.applyMark("link", helpers.parseInline(token.tokens || []), {
      href: token.href,
      target: token.title === TITRE_NOUVEL_ONGLET ? "_blank" : null,
    }),
  renderMarkdown: (node, h) => {
    const href = node.attrs?.href ?? "";
    const suffixe = node.attrs?.target === "_blank" ? SUFFIXE_NOUVEL_ONGLET : "";
    return `[${h.renderChildren(node)}](${href})${suffixe}`;
  },
});

export function extensionsEditeurArticle(options: { placeholder?: string; onRaccourciLien?: () => void } = {}): Extensions {
  return [
    StarterKit.configure({
      // Le titre de l'article est le H1 : seuls H2 et H3 existent dans l'éditeur.
      heading: { levels: [2, 3] },
      link: false,
      underline: false,
      strike: false,
      code: false,
      codeBlock: false,
      hardBreak: false,
    }),
    LienArticle.configure({
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      defaultProtocol: "https",
      protocols: ["http", "https", "mailto", "tel"],
      HTMLAttributes: { target: null, rel: null, class: null },
    }).extend({
      addKeyboardShortcuts() {
        return {
          "Mod-k": () => {
            options.onRaccourciLien?.();
            return true;
          },
        };
      },
    }),
    Placeholder.configure({ placeholder: options.placeholder ?? "" }),
    Markdown,
  ];
}

/** Markdown enregistré → Markdown donné à l'éditeur. */
export function markdownVersEditeur(md: string): string {
  return (md ?? "")
    .replace(/\r\n/g, "\n")
    .replace(/\]\(([^)\s]+)\)\{target="_blank"\}/g, `]($1 "${TITRE_NOUVEL_ONGLET}")`);
}

/** Markdown produit par l'éditeur → Markdown enregistré. */
export function markdownDepuisEditeur(md: string): string {
  return (md ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/&nbsp;/g, " ")
    // L'affichage public ne lit pas les barres obliques d'échappement : on les retire.
    .replace(/\\([\\`*_{}[\]()#+\-.!>~|])/g, "$1")
    // Une citation de plusieurs paragraphes devient plusieurs citations (une par ligne « > »).
    .replace(/^>[ \t]*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Vrai si l'article s'affiche de la même façon avant et après un passage par l'éditeur visuel. */
export function affichageIdentique(avant: string, apres: string): boolean {
  // Les espaces multiples ne se voient pas dans une page : ils ne comptent pas.
  const blocs = (md: string) =>
    JSON.stringify(parseMarkdown(md ?? "", OPTIONS_MARKDOWN_ARTICLE)).replace(/[ \u00a0]+/g, " ");
  return blocs(avant) === blocs(apres);
}

export function compterMots(md: string): number {
  const texte = (md ?? "")
    .replace(/\{target="_blank"\}/g, " ")
    .replace(/\]\([^)]*\)/g, " ")
    .replace(/^\s*(#{1,6}|>|-|\d+[.)])\s+/gm, " ")
    .replace(/^\s*---+\s*$/gm, " ")
    .replace(/[*_[\]]/g, "");
  return texte.split(/\s+/).filter((m) => /[\p{L}\p{N}]/u.test(m)).length;
}

/** Complète une adresse saisie sans protocole ; renvoie null si elle n'est pas acceptable. */
export function normaliserUrlLien(saisie: string): string | null {
  const url = (saisie ?? "").trim();
  if (!url || /\s/.test(url)) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) return url;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return null;
  if (/^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(url)) return `mailto:${url}`;
  return `https://${url}`;
}

/**
 * Nettoie le HTML collé (Google Docs, Word) : pas de H1 ni de niveaux au-delà de H3,
 * listes Word reconstituées. Les styles inline sont écartés par le schéma de l'éditeur.
 */
export function nettoyerHtmlColle(html: string): string {
  if (typeof DOMParser === "undefined") return html;
  const doc = new DOMParser().parseFromString(html, "text/html");
  const renommer = (el: Element, balise: string) => {
    const nouveau = doc.createElement(balise);
    while (el.firstChild) nouveau.appendChild(el.firstChild);
    el.replaceWith(nouveau);
    return nouveau;
  };
  doc.body.querySelectorAll("h1").forEach((el) => renommer(el, "h2"));
  doc.body.querySelectorAll("h4, h5, h6").forEach((el) => renommer(el, "h3"));

  // Word : chaque élément de liste est un paragraphe « mso-list » précédé de sa puce en texte.
  const estListeWord = (el: Element | null) =>
    !!el && el.tagName === "P" && /mso-list:/i.test(el.getAttribute("style") ?? "");
  Array.from(doc.body.querySelectorAll("p")).forEach((p) => {
    if (!estListeWord(p) || !p.isConnected) return;
    const groupe: Element[] = [];
    let courant: Element | null = p;
    while (estListeWord(courant)) {
      groupe.push(courant as Element);
      courant = (courant as Element).nextElementSibling;
    }
    const puce = (el: Element) =>
      Array.from(el.querySelectorAll("span")).find((s) => /mso-list:\s*ignore/i.test(s.getAttribute("style") ?? ""));
    const numerotee = /^\s*(\d+|[a-z])[.)]/i.test(puce(groupe[0])?.textContent ?? "");
    const liste = doc.createElement(numerotee ? "ol" : "ul");
    p.before(liste);
    groupe.forEach((el) => {
      puce(el)?.remove();
      const li = doc.createElement("li");
      const para = doc.createElement("p");
      while (el.firstChild) para.appendChild(el.firstChild);
      li.appendChild(para);
      liste.appendChild(li);
      el.remove();
    });
  });
  return doc.body.innerHTML;
}
