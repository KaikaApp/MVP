"use client";

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../m3/Button";
import { MorphShape } from "../m3/MorphShape";
import { Card } from "../m3/Section";
import { ShapeIcon } from "../m3/ShapeIcon";
import type { ShapeName } from "../m3/shapes";

/** Rôles M3 utilisés en rotation pour les icônes de section. */
const TONES = [
  { fill: "fill-m3-primary-container", ink: "text-m3-on-primary-container", shape: "cookie9", hover: "flower" },
  { fill: "fill-m3-secondary-container", ink: "text-m3-on-secondary-container", shape: "clover4", hover: "cookie12" },
  { fill: "fill-m3-tertiary-container", ink: "text-m3-on-tertiary-container", shape: "sunny", hover: "verySunny" },
  { fill: "fill-m3-success-container", ink: "text-m3-on-success-container", shape: "pentagon", hover: "puffy" },
] as const satisfies readonly { fill: string; ink: string; shape: ShapeName; hover: ShapeName }[];

/** En-tête de page : icône dans une forme qui morphe, titre display, texte de soutien. */
export function PageHero({
  icon: Icon,
  title,
  description,
}: {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
}) {
  return (
    <header className="mx-auto mb-14 max-w-3xl text-center">
      {/* Entrées en CSS : visibles dès le premier rendu, sans attendre l'hydratation */}
      <div className="m3-fade-up mx-auto mb-8 h-24 w-24">
        <MorphShape
          cycle={["cookie9", "flower", "sunny", "cookie12"]}
          interval={3200}
          spin={30}
          className="h-full w-full text-m3-primary-container"
        >
          <Icon className="h-10 w-10 text-m3-on-primary-container" aria-hidden="true" />
        </MorphShape>
      </div>
      <h1 className="type-display-m mb-5 text-m3-on-surface">
        <span className="block overflow-hidden pb-2">
          <span className="m3-rise" style={{ animationDelay: "80ms" }}>
            {title}
          </span>
        </span>
      </h1>
      {description && (
        <p
          className="m3-fade-up type-body-l mx-auto max-w-2xl text-m3-on-surface-variant sm:text-lg"
          style={{ animationDelay: "220ms" }}
        >
          {description}
        </p>
      )}
    </header>
  );
}

/** Section de document : carte M3 avec icône en forme (qui morphe au survol). */
export function DocSection({
  id,
  icon,
  title,
  tone = 0,
  children,
}: {
  id?: string;
  icon?: LucideIcon;
  title: ReactNode;
  tone?: number;
  children: ReactNode;
}) {
  const t = TONES[tone % TONES.length];
  return (
    <div id={id} className="scroll-mt-nav">
      <Card
        as="article"
        hoverLift={false}
        className="rounded-m3-xxl bg-m3-surface-container p-6 sm:p-8"
      >
        <div className="mb-6 flex items-center gap-4">
          {icon && (
            <ShapeIcon
              icon={icon}
              shape={t.shape}
              hoverShape={t.hover}
              fillClassName={t.fill}
              iconClassName={t.ink}
              className="h-12 w-12"
              iconSize="h-5 w-5"
            />
          )}
          <h2 className="type-headline-m min-w-0 [overflow-wrap:anywhere] text-m3-on-surface">{title}</h2>
        </div>
        <div className="type-body-l max-w-[52ch] space-y-4 [overflow-wrap:anywhere] text-m3-on-surface-variant">{children}</div>
      </Card>
    </div>
  );
}

/** Carte mise en avant (conteneur tonal), pour les encarts d'engagement ou de contact. */
export function HighlightCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card
      hoverLift={false}
      className={`relative overflow-hidden rounded-m3-xxl bg-m3-primary-container p-6 text-m3-on-primary-container sm:p-8 ${className}`}
    >
      <MorphShape
        cycle={["flower", "cookie9", "clover8"]}
        interval={4200}
        spin={24}
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 text-m3-primary/10"
      />
      <div className="relative">{children}</div>
    </Card>
  );
}

/** Sommaire numéroté, ancres vers les sections (décalées sous la barre flottante). */
export function DocToc({ items }: { items: { id: string; title: string }[] }) {
  return (
    <nav
      aria-labelledby="doc-toc-title"
      className="m3-fade-up mb-10 rounded-m3-xl bg-m3-surface-container-high p-5 sm:p-6"
      style={{ animationDelay: "320ms" }}
    >
      <h2 id="doc-toc-title" className="type-title-l mb-3 px-1 text-m3-on-surface">
        Sommaire
      </h2>
      <ol className="grid gap-1 sm:grid-cols-2">
        {items.map((item, index) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="state-layer flex min-h-12 items-center gap-3 rounded-m3-l px-2 py-2 type-body-l text-m3-on-surface-variant hover:text-m3-on-surface"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-m3-secondary-container type-label-l text-m3-on-secondary-container">
                {index + 1}
              </span>
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Rangée de liens vers les autres documents. */
export function DocLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <div className="mt-10 flex flex-wrap justify-center gap-2">
      {links.map((link) => (
        <Button key={link.href} href={link.href} variant="outlined" size="s">
          {link.label}
        </Button>
      ))}
    </div>
  );
}

/**
 * Date de dernière modification d'un texte légal. Passer la date réelle du
 * changement : sans `date`, la page affiche la date du jour, ce qui ne dit
 * pas quand le texte a changé.
 */
export function LastUpdated({ date }: { date?: string }) {
  return (
    <p className="mt-12 text-center type-body-s text-m3-on-surface-variant">
      Dernière mise à jour :{" "}
      {date ?? new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
    </p>
  );
}
