"use client";

import {
  LifeBuoy,
  Feather,
  Shield,
  Heart,
  MessageCircle,
  Activity,
  Users,
  PenLine,
} from "lucide-react";
import { Card, SectionHeader, ShapeIcon } from "./m3";
import { PhoneFrame } from "./AppPhone";
import { PhoneWindow } from "./PhoneWindow";
import { EmmaScreen, SosRoomScreen } from "./PhoneScreens";

function ItemList({
  items,
  tint,
}: {
  items: { icon: typeof Heart; text: string }[];
  tint: string;
}) {
  return (
    <ul className="space-y-1">
      {items.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-3 py-1.5">
          <Icon className={`h-5 w-5 shrink-0 ${tint}`} aria-hidden="true" />
          <span className="type-body-m text-m3-on-surface">{text}</span>
        </li>
      ))}
    </ul>
  );
}

export function SupportSection() {
  return (
    <section id="support" className="scroll-mt-nav relative overflow-hidden py-20 md:py-28">
      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <SectionHeader
          eyebrow="Soutien émotionnel"
          tone="tertiary"
          title="Vous n'êtes jamais seule"
          description="Du soutien humain et bienveillant quand vous en avez besoin"
          className="mb-14 md:mb-16"
        />

        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          {/* SOS communautaire */}
          <Card
            as="article"
            index={0}
            className="card-hover flex h-full flex-col rounded-m3-xxl bg-m3-surface-container p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-4">
              <ShapeIcon
                icon={LifeBuoy}
                shape="cookie9"
                hoverShape="softBurst"
                fillClassName="fill-m3-tertiary-container"
                iconClassName="text-m3-on-tertiary-container"
              />
              <div>
                <h3 className="type-headline-m text-m3-on-surface">SOS Communautaire</h3>
                <p className="type-body-m text-m3-on-surface-variant">Entraide entre utilisatrices</p>
              </div>
            </div>
            <PhoneWindow shapes={["cookie9", "softBurst", "puffy"]} shapeClassName="text-m3-tertiary-container">
              <PhoneFrame>
                <SosRoomScreen />
              </PhoneFrame>
            </PhoneWindow>
            <ItemList
              tint="text-m3-tertiary"
              items={[
                { icon: Users, text: "Connexion anonyme et sécurisée" },
                { icon: Shield, text: "Charte et outils de signalement" },
                { icon: Heart, text: "Aucun jugement, que de l'écoute" },
              ]}
            />
          </Card>

          {/* Emma */}
          <Card
            as="article"
            index={1}
            className="card-hover flex h-full flex-col rounded-m3-xxl bg-m3-surface-container p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center gap-4">
              <ShapeIcon
                icon={Feather}
                shape="sunny"
                hoverShape="verySunny"
                fillClassName="fill-m3-secondary-container"
                iconClassName="text-m3-on-secondary-container"
              />
              <div>
                <h3 className="type-headline-m text-m3-on-surface">Emma</h3>
                <p className="type-body-m text-m3-on-surface-variant">Votre compagne d&apos;écriture</p>
              </div>
            </div>

            <PhoneWindow shapes={["flower", "cookie12", "clover8"]} shapeClassName="text-m3-secondary-container">
              <PhoneFrame tab={2}>
                <EmmaScreen />
              </PhoneFrame>
            </PhoneWindow>

            <ItemList
              tint="text-m3-secondary"
              items={[
                { icon: MessageCircle, text: "Écoute attentive et sans jugement" },
                { icon: Activity, text: "Exercices de respiration et d'ancrage" },
                { icon: PenLine, text: "Suggestions d'écriture personnalisées" },
              ]}
            />
          </Card>
        </div>
      </div>
    </section>
  );
}
