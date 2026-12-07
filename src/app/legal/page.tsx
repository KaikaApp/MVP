"use client";

import { Building2, FileText, Monitor, Scale, User } from "lucide-react";
import { Button } from "@/components/landing/m3/Button";
import { SubpageShell } from "@/components/landing/site/SubpageShell";
import {
  DocSection,
  HighlightCard,
  LastUpdated,
  PageHero,
} from "@/components/landing/site/DocBlocks";

const strong = "font-semibold text-m3-on-surface";
const link = "font-medium text-m3-primary underline-offset-4 hover:underline";

export default function LegalPage() {
  return (
    <SubpageShell>
      <div className="mx-auto max-w-4xl">
        <PageHero
          icon={Scale}
          title="Mentions Légales"
          description="Informations légales relatives à Kaika"
        />

        <div className="space-y-6">
          <DocSection icon={Building2} title="Éditeur du site" tone={0}>
            <p>
              <strong className={strong}>Kaika</strong><br />
              Application d'écriture émotionnelle
            </p>
            <p>
              <strong className={strong}>Siège social :</strong><br />
              [Adresse à compléter]<br />
              [Code postal, Ville]<br />
              France
            </p>
            <p>
              <strong className={strong}>Contact :</strong><br />
              Email : <a href="mailto:contact@kaika.app" className={link}>contact@kaika.app</a>
            </p>
            <p>
              <strong className={strong}>Forme juridique :</strong><br />
              [À compléter - SAS, SARL, etc.]
            </p>
            <p>
              <strong className={strong}>Numéro SIRET :</strong><br />
              [À compléter]
            </p>
            <p>
              <strong className={strong}>Numéro de TVA intracommunautaire :</strong><br />
              [À compléter]
            </p>
          </DocSection>

          <DocSection icon={User} title="Directeur de la publication" tone={1}>
            <p>
              <strong className={strong}>Nom :</strong> [À compléter]<br />
              <strong className={strong}>Qualité :</strong> [Président / Gérant / etc.]
            </p>
          </DocSection>

          <DocSection icon={Monitor} title="Hébergement" tone={3}>
            <p>
              <strong className={strong}>Vercel Inc.</strong><br />
              340 S Lemon Ave #4133<br />
              Walnut, CA 91789<br />
              États-Unis
            </p>
            <p>
              <strong className={strong}>Site web :</strong>{" "}
              <a href="https://vercel.com" target="_blank" rel="noopener noreferrer" className={link}>
                vercel.com
              </a>
            </p>
          </DocSection>

          <DocSection icon={FileText} title="Propriété intellectuelle" tone={2}>
            <p>
              L'ensemble du contenu de ce site (textes, images, vidéos, logos, icônes, sons, logiciels, etc.)
              est la propriété exclusive de Kaika ou de ses partenaires et est protégé par les lois françaises
              et internationales relatives à la propriété intellectuelle.
            </p>
            <p>
              Toute reproduction, représentation, modification, publication, adaptation de tout ou partie
              des éléments du site, quel que soit le moyen ou le procédé utilisé, est interdite, sauf
              autorisation écrite préalable de Kaika.
            </p>
            <p>
              Toute exploitation non autorisée du site ou de l'un quelconque des éléments qu'il contient
              sera considérée comme constitutive d'une contrefaçon et poursuivie conformément aux dispositions
              des articles L.335-2 et suivants du Code de Propriété Intellectuelle.
            </p>
          </DocSection>

          <HighlightCard>
            <h3 className="type-headline-s mb-5">Documents associés</h3>
            <div className="flex flex-wrap gap-2">
              <Button href="/privacy" variant="elevated" size="s">
                Politique de confidentialité
              </Button>
              <Button href="/terms" variant="elevated" size="s">
                Conditions Générales d'Utilisation
              </Button>
              <Button href="/contact" variant="elevated" size="s">
                Nous contacter
              </Button>
            </div>
          </HighlightCard>
        </div>

        <LastUpdated />
      </div>
    </SubpageShell>
  );
}
