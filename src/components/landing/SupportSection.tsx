"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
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
import {
  Card,
  MorphShape,
  SectionHeader,
  ShapeIcon,
  effectsDefault,
  spatialDefault,
} from "./m3";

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

/** Conversation qui se joue à l'entrée dans le viewport : message → saisie → réponse. */
function ChatDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const timers = [
      window.setTimeout(() => setStage(1), 150),
      window.setTimeout(() => setStage(2), 900),
      window.setTimeout(() => setStage(3), 2300),
    ];
    return () => timers.forEach(window.clearTimeout);
  }, [inView]);

  const bubble = {
    initial: { opacity: 0, scale: 0.6, y: 12 },
    animate: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.6 },
    transition: { ...spatialDefault, opacity: effectsDefault },
  };

  return (
    <div
      ref={ref}
      className="mb-6 flex min-h-[9.5rem] flex-col justify-end gap-3 rounded-m3-xl bg-m3-surface-container-lowest p-4"
    >
      <AnimatePresence>
        {stage >= 1 && (
          <motion.div key="q" className="flex justify-end" {...bubble} style={{ originX: 1, originY: 1 }}>
            <div className="max-w-[80%] rounded-[20px] rounded-br-m3-xs bg-m3-primary px-4 py-2.5 type-body-m text-m3-on-primary">
              J&apos;ai besoin de parler à quelqu&apos;un...
            </div>
          </motion.div>
        )}
        {stage === 2 && (
          <motion.div key="typing" className="flex justify-start" {...bubble} style={{ originX: 0, originY: 1 }}>
            <div className="flex gap-1 rounded-[20px] rounded-bl-m3-xs bg-m3-surface-container-high px-4 py-3.5" aria-label="En train d'écrire">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-m3-on-surface-variant"
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          </motion.div>
        )}
        {stage >= 3 && (
          <motion.div key="a" className="flex justify-start" {...bubble} style={{ originX: 0, originY: 1 }}>
            <div className="max-w-[80%] rounded-[20px] rounded-bl-m3-xs bg-m3-secondary-container px-4 py-2.5 type-body-m text-m3-on-secondary-container">
              Je suis là pour toi. Prends ton temps 💕
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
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
            <ChatDemo />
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

            <div className="mb-6 flex min-h-[9.5rem] flex-col items-center justify-center rounded-m3-xl bg-m3-surface-container-lowest py-5 text-center">
              <MorphShape
                cycle={["flower", "cookie12", "clover8", "puffy"]}
                interval={2400}
                spin={45}
                className="mb-3 h-20 w-20 text-m3-secondary-container"
              >
                <span className="text-3xl" aria-hidden="true">🌸</span>
              </MorphShape>
              <p className="font-serif text-base italic text-m3-on-surface-variant">
                « Comment te sens-tu aujourd&apos;hui ? »
              </p>
            </div>

            <ItemList
              tint="text-m3-secondary"
              items={[
                { icon: MessageCircle, text: "Écoute attentive et sans jugement" },
                { icon: Activity, text: "Micro-exercices adaptés à votre humeur" },
                { icon: PenLine, text: "Suggestions d'écriture personnalisées" },
              ]}
            />
          </Card>
        </div>
      </div>
    </section>
  );
}
