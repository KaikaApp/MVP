"use client";

import { 
  Bold, 
  Italic, 
  Underline, 
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code,
  Undo,
  Redo,
  Link as LinkIcon,
  Image,
  Minus
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  // Ces props seront utilisées avec l'éditeur Tiptap
  onBold?: () => void;
  onItalic?: () => void;
  onUnderline?: () => void;
  onStrike?: () => void;
  onHeading1?: () => void;
  onHeading2?: () => void;
  onHeading3?: () => void;
  onBulletList?: () => void;
  onOrderedList?: () => void;
  onBlockquote?: () => void;
  onCode?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onLink?: () => void;
  onImage?: () => void;
  onHorizontalRule?: () => void;
  // États actifs
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  isStrike?: boolean;
  isHeading1?: boolean;
  isHeading2?: boolean;
  isHeading3?: boolean;
  isBulletList?: boolean;
  isOrderedList?: boolean;
  isBlockquote?: boolean;
  isCode?: boolean;
  canUndo?: boolean;
  canRedo?: boolean;
  disabled?: boolean;
}

export function Toolbar({
  onBold,
  onItalic,
  onUnderline,
  onStrike,
  onHeading1,
  onHeading2,
  onHeading3,
  onBulletList,
  onOrderedList,
  onBlockquote,
  onCode,
  onUndo,
  onRedo,
  onLink,
  onImage,
  onHorizontalRule,
  isBold,
  isItalic,
  isUnderline,
  isStrike,
  isHeading1,
  isHeading2,
  isHeading3,
  isBulletList,
  isOrderedList,
  isBlockquote,
  isCode,
  canUndo = true,
  canRedo = true,
  disabled = false,
}: ToolbarProps) {
  // Bouton icône M3 : pilule au repos, carré arrondi une fois activé.
  const buttonClass = (isActive?: boolean) =>
    cn(
      "state-layer inline-flex h-10 w-10 shrink-0 items-center justify-center transition-[border-radius,background-color,color] duration-300 ease-[cubic-bezier(0.2,0,0,1)] disabled:cursor-not-allowed disabled:opacity-40",
      isActive
        ? "rounded-[12px] bg-m3-secondary-container text-m3-on-secondary-container"
        : "rounded-full text-m3-on-surface-variant hover:text-m3-on-surface",
      disabled && "text-m3-on-surface-variant/60"
    );

  const divider = <div className="mx-1 h-6 w-px shrink-0 bg-m3-outline-variant" role="separator" aria-orientation="vertical" />;

  return (
    <div
      className="flex flex-wrap items-center gap-0.5 border-b border-m3-outline-variant/60 bg-m3-surface-container px-2 py-1.5"
      role="toolbar"
      aria-label="Mise en forme"
    >
      {/* Historique */}
      <button
        type="button"
        onClick={onUndo}
        disabled={disabled || !canUndo}
        className={buttonClass()}
        title="Annuler (⌘Z)"
        aria-label="Annuler"
      >
        <Undo className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onRedo}
        disabled={disabled || !canRedo}
        className={buttonClass()}
        title="Rétablir (⌘⇧Z)"
        aria-label="Rétablir"
      >
        <Redo className="h-5 w-5" aria-hidden="true" />
      </button>

      {divider}

      {/* Formatage texte */}
      <button
        type="button"
        onClick={onBold}
        disabled={disabled}
        className={buttonClass(isBold)}
        title="Gras (⌘B)"
        aria-label="Gras"
        aria-pressed={!!isBold}
      >
        <Bold className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onItalic}
        disabled={disabled}
        className={buttonClass(isItalic)}
        title="Italique (⌘I)"
        aria-label="Italique"
        aria-pressed={!!isItalic}
      >
        <Italic className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onUnderline}
        disabled={disabled}
        className={buttonClass(isUnderline)}
        title="Souligné (⌘U)"
        aria-label="Souligné"
        aria-pressed={!!isUnderline}
      >
        <Underline className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onStrike}
        disabled={disabled}
        className={buttonClass(isStrike)}
        title="Barré"
        aria-label="Barré"
        aria-pressed={!!isStrike}
      >
        <Strikethrough className="h-5 w-5" aria-hidden="true" />
      </button>

      {divider}

      {/* Titres */}
      <button
        type="button"
        onClick={onHeading1}
        disabled={disabled}
        className={buttonClass(isHeading1)}
        title="Titre 1"
        aria-label="Titre 1"
        aria-pressed={!!isHeading1}
      >
        <Heading1 className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onHeading2}
        disabled={disabled}
        className={buttonClass(isHeading2)}
        title="Titre 2"
        aria-label="Titre 2"
        aria-pressed={!!isHeading2}
      >
        <Heading2 className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onHeading3}
        disabled={disabled}
        className={buttonClass(isHeading3)}
        title="Titre 3"
        aria-label="Titre 3"
        aria-pressed={!!isHeading3}
      >
        <Heading3 className="h-5 w-5" aria-hidden="true" />
      </button>

      {divider}

      {/* Listes */}
      <button
        type="button"
        onClick={onBulletList}
        disabled={disabled}
        className={buttonClass(isBulletList)}
        title="Liste à puces"
        aria-label="Liste à puces"
        aria-pressed={!!isBulletList}
      >
        <List className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onOrderedList}
        disabled={disabled}
        className={buttonClass(isOrderedList)}
        title="Liste numérotée"
        aria-label="Liste numérotée"
        aria-pressed={!!isOrderedList}
      >
        <ListOrdered className="h-5 w-5" aria-hidden="true" />
      </button>

      {divider}

      {/* Blocs */}
      <button
        type="button"
        onClick={onBlockquote}
        disabled={disabled}
        className={buttonClass(isBlockquote)}
        title="Citation"
        aria-label="Citation"
        aria-pressed={!!isBlockquote}
      >
        <Quote className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onCode}
        disabled={disabled}
        className={buttonClass(isCode)}
        title="Code"
        aria-label="Code"
        aria-pressed={!!isCode}
      >
        <Code className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onHorizontalRule}
        disabled={disabled}
        className={buttonClass()}
        title="Ligne horizontale"
        aria-label="Ligne horizontale"
      >
        <Minus className="h-5 w-5" aria-hidden="true" />
      </button>

      {divider}

      {/* Médias */}
      <button
        type="button"
        onClick={onLink}
        disabled={disabled}
        className={buttonClass()}
        title="Lien"
        aria-label="Lien"
      >
        <LinkIcon className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onImage}
        disabled={disabled}
        className={buttonClass()}
        title="Image"
        aria-label="Image"
      >
        <Image className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}


