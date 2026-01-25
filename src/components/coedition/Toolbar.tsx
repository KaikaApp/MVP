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
  const buttonClass = (isActive?: boolean) =>
    `p-2 rounded-lg transition-colors ${
      disabled
        ? "text-text-light cursor-not-allowed"
        : isActive
        ? "bg-indigo-100 text-indigo-600"
        : "text-text-muted hover:bg-cream-100 hover:text-text-primary"
    }`;

  const divider = <div className="w-px h-6 bg-cream-200" />;

  return (
    <div className="flex items-center gap-1 p-2 bg-white border-b border-cream-200 flex-wrap">
      {/* Historique */}
      <button
        onClick={onUndo}
        disabled={disabled || !canUndo}
        className={buttonClass()}
        title="Annuler (⌘Z)"
      >
        <Undo className="w-4 h-4" />
      </button>
      <button
        onClick={onRedo}
        disabled={disabled || !canRedo}
        className={buttonClass()}
        title="Rétablir (⌘⇧Z)"
      >
        <Redo className="w-4 h-4" />
      </button>

      {divider}

      {/* Formatage texte */}
      <button
        onClick={onBold}
        disabled={disabled}
        className={buttonClass(isBold)}
        title="Gras (⌘B)"
      >
        <Bold className="w-4 h-4" />
      </button>
      <button
        onClick={onItalic}
        disabled={disabled}
        className={buttonClass(isItalic)}
        title="Italique (⌘I)"
      >
        <Italic className="w-4 h-4" />
      </button>
      <button
        onClick={onUnderline}
        disabled={disabled}
        className={buttonClass(isUnderline)}
        title="Souligné (⌘U)"
      >
        <Underline className="w-4 h-4" />
      </button>
      <button
        onClick={onStrike}
        disabled={disabled}
        className={buttonClass(isStrike)}
        title="Barré"
      >
        <Strikethrough className="w-4 h-4" />
      </button>

      {divider}

      {/* Titres */}
      <button
        onClick={onHeading1}
        disabled={disabled}
        className={buttonClass(isHeading1)}
        title="Titre 1"
      >
        <Heading1 className="w-4 h-4" />
      </button>
      <button
        onClick={onHeading2}
        disabled={disabled}
        className={buttonClass(isHeading2)}
        title="Titre 2"
      >
        <Heading2 className="w-4 h-4" />
      </button>
      <button
        onClick={onHeading3}
        disabled={disabled}
        className={buttonClass(isHeading3)}
        title="Titre 3"
      >
        <Heading3 className="w-4 h-4" />
      </button>

      {divider}

      {/* Listes */}
      <button
        onClick={onBulletList}
        disabled={disabled}
        className={buttonClass(isBulletList)}
        title="Liste à puces"
      >
        <List className="w-4 h-4" />
      </button>
      <button
        onClick={onOrderedList}
        disabled={disabled}
        className={buttonClass(isOrderedList)}
        title="Liste numérotée"
      >
        <ListOrdered className="w-4 h-4" />
      </button>

      {divider}

      {/* Blocs */}
      <button
        onClick={onBlockquote}
        disabled={disabled}
        className={buttonClass(isBlockquote)}
        title="Citation"
      >
        <Quote className="w-4 h-4" />
      </button>
      <button
        onClick={onCode}
        disabled={disabled}
        className={buttonClass(isCode)}
        title="Code"
      >
        <Code className="w-4 h-4" />
      </button>
      <button
        onClick={onHorizontalRule}
        disabled={disabled}
        className={buttonClass()}
        title="Ligne horizontale"
      >
        <Minus className="w-4 h-4" />
      </button>

      {divider}

      {/* Médias */}
      <button
        onClick={onLink}
        disabled={disabled}
        className={buttonClass()}
        title="Lien"
      >
        <LinkIcon className="w-4 h-4" />
      </button>
      <button
        onClick={onImage}
        disabled={disabled}
        className={buttonClass()}
        title="Image"
      >
        <Image className="w-4 h-4" />
      </button>
    </div>
  );
}


