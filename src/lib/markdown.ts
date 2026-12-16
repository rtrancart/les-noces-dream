// Mini-renderer markdown sans dépendance externe.
// Supporte : ## H2, ### H3, **gras**, *italique*, > citation, - liste, paragraphes.
// Les articles du blog activent en plus (OPTIONS_MARKDOWN_ARTICLE) les listes numérotées
// et, à l'affichage, les liens (renderInlineHtmlAvecLiens). Les autres pages ne changent pas.

export interface OptionsMarkdown {
  /** Reconnaît « 1. élément » comme liste numérotée (sinon : paragraphe, comme avant). */
  listesNumerotees?: boolean;
}

export const OPTIONS_MARKDOWN_ARTICLE: OptionsMarkdown = { listesNumerotees: true };

/** Suffixe d'un lien qui s'ouvre dans un nouvel onglet : [texte](url){target="_blank"} */
export const SUFFIXE_NOUVEL_ONGLET = '{target="_blank"}';

type BlocDeBase =
  | { type: "h1"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "quote"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "hr" };

type Block = BlocDeBase | { type: "ol"; items: string[]; debut: number };

function renderInline(text: string): string {
  let t = text;
  // Échappement HTML basique
  t = t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // Gras puis italique
  t = t.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  t = t.replace(/(^|[^*])\*([^*]+)\*/g, "$1<em>$2</em>");
  return t;
}

const LIEN_MARKDOWN = /\[([^\]\n]+)\]\(([^)\s]+)\)(\{target="_blank"\})?/g;

function urlLienAutorisee(url: string): boolean {
  return /^(https?:\/\/|mailto:|tel:)/i.test(url) || (url.startsWith("/") && !url.startsWith("//"));
}

/**
 * Comme renderInlineHtml, avec en plus les liens [texte](url) et [texte](url){target="_blank"}.
 * Seules les adresses http(s), mailto, tel et les chemins internes deviennent des liens.
 */
export function renderInlineHtmlAvecLiens(text: string, classeLien = ""): string {
  const liens: string[] = [];
  const sansLiens = text.replace(LIEN_MARKDOWN, (tout, libelle: string, url: string, onglet?: string) => {
    if (!urlLienAutorisee(url)) return tout;
    const href = url.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const attributs = [
      `href="${href}"`,
      classeLien ? `class="${classeLien}"` : "",
      onglet ? 'target="_blank" rel="noopener noreferrer"' : "",
    ].filter(Boolean);
    liens.push(`<a ${attributs.join(" ")}>${renderInline(libelle)}</a>`);
    return `\u0000${liens.length - 1}\u0000`;
  });
  return renderInline(sansLiens).replace(/\u0000(\d+)\u0000/g, (_, i: string) => liens[Number(i)]);
}

export function parseMarkdown(md: string): BlocDeBase[];
export function parseMarkdown(md: string, options: OptionsMarkdown): Block[];
export function parseMarkdown(md: string, options: OptionsMarkdown = {}): Block[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let buffer: string[] = [];
  let listBuffer: string[] = [];
  let olBuffer: string[] = [];
  let olDebut = 1;

  const flushParagraph = () => {
    if (buffer.length) {
      const text = buffer.join(" ").trim();
      if (text) blocks.push({ type: "p", text });
      buffer = [];
    }
  };
  const flushOl = () => {
    if (olBuffer.length) {
      blocks.push({ type: "ol", items: olBuffer, debut: olDebut });
      olBuffer = [];
    }
  };
  const flushList = () => {
    if (listBuffer.length) {
      blocks.push({ type: "ul", items: listBuffer });
      listBuffer = [];
    }
    flushOl();
  };

  for (const raw of lines) {
    const line = raw.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (/^---+$/.test(line)) {
      flushParagraph();
      flushList();
      blocks.push({ type: "hr" });
      continue;
    }

    if (line.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      continue;
    }
    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }
    if (line.startsWith("# ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h1", text: line.slice(2).trim() });
      continue;
    }
    if (line.startsWith("> ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "quote", text: line.slice(2).trim() });
      continue;
    }
    if (line.startsWith("- ")) {
      flushParagraph();
      flushOl();
      listBuffer.push(line.slice(2).trim());
      continue;
    }
    const numero = options.listesNumerotees ? /^(\d{1,9})[.)]\s+(.*)$/.exec(line) : null;
    if (numero) {
      flushParagraph();
      if (listBuffer.length) flushList();
      if (!olBuffer.length) olDebut = parseInt(numero[1], 10);
      olBuffer.push(numero[2].trim());
      continue;
    }

    flushList();
    buffer.push(line);
  }
  flushParagraph();
  flushList();

  return blocks;
}

export function renderInlineHtml(text: string): string {
  return renderInline(text);
}
