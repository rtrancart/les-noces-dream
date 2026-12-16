import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/core";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Anchor as PopoverAnchor } from "@radix-ui/react-popover";
import { Popover, PopoverContent } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  affichageIdentique,
  compterMots,
  extensionsEditeurArticle,
  markdownDepuisEditeur,
  markdownVersEditeur,
  nettoyerHtmlColle,
  normaliserUrlLien,
} from "@/lib/editeurArticle";

interface Props {
  /** Contenu de l'article, en Markdown. */
  value: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
}

const CONTENU =
  "min-h-[340px] px-5 py-4 font-sans text-sm leading-relaxed text-foreground outline-none " +
  "[&_h2]:font-serif [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-6 [&_h2]:mb-2 " +
  "[&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 " +
  "[&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_li>p]:my-1 " +
  "[&_blockquote]:border-l-2 [&_blockquote]:border-[hsl(var(--champagne))] [&_blockquote]:pl-4 [&_blockquote]:my-3 [&_blockquote]:italic [&_blockquote]:text-foreground/80 " +
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 " +
  "[&_hr]:my-5 [&_hr]:border-[hsl(var(--champagne)/0.6)] " +
  "[&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)] [&_p.is-editor-empty:first-child]:before:text-muted-foreground/70 " +
  "[&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:pointer-events-none";

function BoutonOutil({
  label,
  icone: Icone,
  actif = false,
  disabled = false,
  onClick,
}: {
  label: string;
  icone: LucideIcon;
  actif?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={actif}
          disabled={disabled}
          // Garde la sélection dans l'éditeur pendant le clic.
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClick}
          className={cn(
            "inline-flex h-8 w-8 items-center justify-center rounded text-foreground/70 transition-colors",
            "hover:bg-[hsl(var(--champagne)/0.25)] hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:pointer-events-none disabled:opacity-35",
            actif && "bg-[hsl(var(--champagne)/0.45)] text-foreground",
          )}
        >
          <Icone className="h-4 w-4" />
        </button>
      </TooltipTrigger>
      <TooltipContent side="top" className="font-sans text-xs">
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

const Separateur = () => <span aria-hidden className="mx-1 h-5 w-px bg-[hsl(var(--champagne)/0.6)]" />;

function charger(editor: Editor, markdown: string) {
  editor.commands.setContent(markdownVersEditeur(markdown), { contentType: "markdown", emitUpdate: false });
}

export default function EditeurArticle({ value, onChange, placeholder }: Props) {
  const [modeMarkdown, setModeMarkdown] = useState(false);
  const [avertissement, setAvertissement] = useState(false);
  const [lienOuvert, setLienOuvert] = useState(false);
  const [lienUrl, setLienUrl] = useState("");
  const [lienOnglet, setLienOnglet] = useState(false);
  const [lienErreur, setLienErreur] = useState(false);

  // Dernier Markdown connu de l'éditeur visuel : évite de recharger ce qu'il vient d'émettre.
  const dernierMarkdown = useRef(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const ouvrirLienRef = useRef<() => void>(() => {});

  const extensions = useMemo(
    () => extensionsEditeurArticle({ placeholder, onRaccourciLien: () => ouvrirLienRef.current() }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const editor = useEditor({
    extensions,
    content: markdownVersEditeur(value),
    contentType: "markdown",
    editorProps: {
      attributes: { class: CONTENU, "aria-label": "Contenu de l'article", role: "textbox", "aria-multiline": "true" },
      transformPastedHTML: nettoyerHtmlColle,
    },
    onUpdate: ({ editor: ed }) => {
      const md = markdownDepuisEditeur(ed.getMarkdown());
      dernierMarkdown.current = md;
      onChangeRef.current(md);
    },
  });

  // À l'ouverture : si l'éditeur visuel ne peut pas restituer l'article tel qu'il s'affiche
  // aujourd'hui, on reste sur le Markdown brut pour ne rien altérer sans le dire.
  const verifie = useRef(false);
  useEffect(() => {
    if (!editor || verifie.current) return;
    verifie.current = true;
    if (value.trim() && !affichageIdentique(value, markdownDepuisEditeur(editor.getMarkdown()))) {
      setModeMarkdown(true);
      setAvertissement(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor]);

  // Contenu remplacé de l'extérieur (autre article) : on recharge l'éditeur visuel.
  useEffect(() => {
    if (!editor || modeMarkdown || value === dernierMarkdown.current) return;
    dernierMarkdown.current = value;
    charger(editor, value);
  }, [editor, value, modeMarkdown]);

  const etat = useEditorState({
    editor,
    selector: ({ editor: ed }) => ({
      h2: ed?.isActive("heading", { level: 2 }) ?? false,
      h3: ed?.isActive("heading", { level: 3 }) ?? false,
      gras: ed?.isActive("bold") ?? false,
      italique: ed?.isActive("italic") ?? false,
      lien: ed?.isActive("link") ?? false,
      puces: ed?.isActive("bulletList") ?? false,
      numeros: ed?.isActive("orderedList") ?? false,
      citation: ed?.isActive("blockquote") ?? false,
      annuler: ed?.can().undo() ?? false,
      retablir: ed?.can().redo() ?? false,
    }),
  });

  const ouvrirLien = useCallback(() => {
    if (!editor) return;
    const attrs = editor.getAttributes("link");
    setLienUrl(attrs.href ?? "");
    setLienOnglet(attrs.target === "_blank");
    setLienErreur(false);
    setLienOuvert(true);
  }, [editor]);
  ouvrirLienRef.current = ouvrirLien;

  const appliquerLien = () => {
    if (!editor) return;
    const href = normaliserUrlLien(lienUrl);
    if (!href) {
      setLienErreur(true);
      return;
    }
    const attrs = { href, target: lienOnglet ? "_blank" : null };
    const chaine = editor.chain().focus();
    if (editor.state.selection.empty && !editor.isActive("link")) {
      // Rien de sélectionné : l'adresse devient le texte du lien.
      chaine.insertContent({ type: "text", text: href, marks: [{ type: "link", attrs }] }).run();
    } else {
      chaine.extendMarkRange("link").setLink(attrs).run();
    }
    setLienOuvert(false);
  };

  const retirerLien = () => {
    editor?.chain().focus().extendMarkRange("link").unsetLink().run();
    setLienOuvert(false);
  };

  const basculer = () => {
    if (!editor) return;
    if (modeMarkdown) {
      dernierMarkdown.current = value;
      charger(editor, value);
      setModeMarkdown(false);
    } else {
      setLienOuvert(false);
      setModeMarkdown(true);
    }
  };

  const mots = compterMots(value);
  const visuelDesactive = modeMarkdown || !editor;

  return (
    <div className="rounded-md border border-[hsl(var(--champagne)/0.6)] bg-background">
      <div className="max-h-[60vh] min-h-[400px] overflow-y-auto rounded-t-md">
        <Popover open={lienOuvert} onOpenChange={setLienOuvert}>
          <PopoverAnchor asChild>
            <div
              role="toolbar"
              aria-label="Mise en forme"
              className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-[hsl(var(--champagne)/0.6)] bg-[hsl(var(--background))] px-2 py-1.5"
            >
              <BoutonOutil label="Titre 2" icone={Heading2} actif={etat?.h2} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()} />
              <BoutonOutil label="Titre 3" icone={Heading3} actif={etat?.h3} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()} />
              <Separateur />
              <BoutonOutil label="Gras (Ctrl+B)" icone={Bold} actif={etat?.gras} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleBold().run()} />
              <BoutonOutil label="Italique (Ctrl+I)" icone={Italic} actif={etat?.italique} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleItalic().run()} />
              <BoutonOutil label="Lien (Ctrl+K)" icone={LinkIcon} actif={etat?.lien || lienOuvert} disabled={visuelDesactive} onClick={ouvrirLien} />
              <Separateur />
              <BoutonOutil label="Liste à puces" icone={List} actif={etat?.puces} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleBulletList().run()} />
              <BoutonOutil label="Liste numérotée" icone={ListOrdered} actif={etat?.numeros} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleOrderedList().run()} />
              <BoutonOutil label="Citation" icone={Quote} actif={etat?.citation} disabled={visuelDesactive} onClick={() => editor?.chain().focus().toggleBlockquote().run()} />
              <Separateur />
              <BoutonOutil label="Annuler (Ctrl+Z)" icone={Undo2} disabled={visuelDesactive || !etat?.annuler} onClick={() => editor?.chain().focus().undo().run()} />
              <BoutonOutil label="Rétablir (Ctrl+Maj+Z)" icone={Redo2} disabled={visuelDesactive || !etat?.retablir} onClick={() => editor?.chain().focus().redo().run()} />
            </div>
          </PopoverAnchor>
          <PopoverContent align="start" className="w-80 space-y-3">
            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                appliquerLien();
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="editeur-lien-url" className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                  Adresse du lien
                </Label>
                <Input
                  id="editeur-lien-url"
                  value={lienUrl}
                  onChange={(e) => {
                    setLienUrl(e.target.value);
                    setLienErreur(false);
                  }}
                  placeholder="https://…"
                  aria-invalid={lienErreur}
                />
                {lienErreur && <p className="font-sans text-xs text-destructive">Saisissez une adresse valide.</p>}
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="editeur-lien-onglet" checked={lienOnglet} onCheckedChange={(v) => setLienOnglet(v === true)} />
                <Label htmlFor="editeur-lien-onglet" className="font-sans text-sm font-normal">
                  Ouvrir dans un nouvel onglet
                </Label>
              </div>
              <div className="flex justify-between gap-2">
                {etat?.lien ? (
                  <Button type="button" variant="ghost" size="sm" className="font-sans text-xs" onClick={retirerLien}>
                    Retirer le lien
                  </Button>
                ) : (
                  <span />
                )}
                <Button type="submit" size="sm" className="font-sans text-xs">
                  Appliquer
                </Button>
              </div>
            </form>
          </PopoverContent>
        </Popover>

        {modeMarkdown ? (
          <Textarea
            aria-label="Contenu de l'article en Markdown"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="min-h-[340px] resize-none rounded-none border-0 px-5 py-4 font-mono text-xs leading-relaxed shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 [field-sizing:content]"
            placeholder={"## Titre de section\n\nParagraphe avec **gras** et *italique*."}
          />
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      {avertissement && modeMarkdown && (
        <p className="border-t border-[hsl(var(--champagne)/0.6)] px-3 py-2 font-sans text-xs text-muted-foreground">
          Cet article contient une mise en forme que l'éditeur visuel réécrirait (titre de niveau 1 ou 4, texte entre
          crochets…). Il s'ouvre donc en Markdown ; passer à l'éditeur visuel puis modifier le texte ajustera cette mise
          en forme.
        </p>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-[hsl(var(--champagne)/0.6)] px-3 py-1.5">
        <button
          type="button"
          onClick={basculer}
          aria-pressed={modeMarkdown}
          className="font-sans text-[11px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:underline"
        >
          {modeMarkdown ? "Revenir à l'éditeur visuel" : "Voir le Markdown"}
        </button>
        <span className="font-sans text-[11px] tabular-nums text-muted-foreground" aria-live="off">
          {mots} {mots > 1 ? "mots" : "mot"}
        </span>
      </div>
    </div>
  );
}
