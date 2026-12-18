"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Heart, PenLine, ArrowRight, HelpCircle } from "lucide-react";
import {
  Button,
  Chip,
  MorphShape,
  effectsSlow,
  inViewOnce,
  spatialDefault,
  spatialSlow,
} from "./m3";
import { useSessionStatus } from "./site/session";
import { STORE_BUTTONS_VISIBLE, StoreButtons } from "./site/StoreButtons";

export function FinalCTASection() {
  const session = useSessionStatus();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateA = useTransform(scrollYProgress, [0, 1], [-40, reduce ? -40 : 80]);
  const rotateB = useTransform(scrollYProgress, [0, 1], [30, reduce ? 30 : -90]);

  return (
    <section id="telecharger" className="scroll-mt-nav relative px-2 py-6 sm:px-4">
      <motion.div
        ref={ref}
        className="relative overflow-hidden rounded-m3-xxl bg-m3-primary-container px-5 py-20 text-center text-m3-on-primary-container sm:px-8 md:py-28"
        initial={{ opacity: 0, scale: 0.92, borderRadius: 160 }}
        whileInView={{ opacity: 1, scale: 1, borderRadius: 48 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ ...spatialSlow, opacity: effectsSlow }}
      >
        <motion.div
          className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 sm:h-96 sm:w-96"
          style={{ rotate: rotateA }}
        >
          <MorphShape
            cycle={["flower", "cookie9", "clover8"]}
            interval={4000}
            className="h-full w-full text-m3-primary/10"
          />
        </motion.div>
        <motion.div
          className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 sm:h-96 sm:w-96"
          style={{ rotate: rotateB }}
        >
          <MorphShape
            cycle={["softBoom", "puffy", "sunny"]}
            interval={4600}
            className="h-full w-full text-m3-secondary/15"
          />
        </motion.div>

        <div className="relative z-10 mx-auto max-w-3xl">
          <motion.div
            className="mx-auto mb-8 h-24 w-24"
            initial={{ scale: 0, rotate: -120 }}
            whileInView={{ scale: 1, rotate: 0 }}
            whileHover={{ scale: 1.1, rotate: 12 }}
            whileTap={{ scale: 0.92 }}
            viewport={inViewOnce}
            transition={{ ...spatialDefault, delay: 0.15 }}
          >
            <MorphShape
              cycle={["heart", "cookie9", "flower", "heart"]}
              interval={2200}
              className="h-full w-full text-m3-primary"
            >
              <Heart className="h-10 w-10 text-m3-on-primary" aria-hidden="true" />
            </MorphShape>
          </motion.div>

          {/* L'observateur est sur le h2 : les lignes masquées (translatées hors de leur
              parent overflow-hidden) ne seraient jamais « visibles » elles-mêmes. */}
          <motion.h2
            className="type-display-l mb-6"
            initial="hidden"
            whileInView="show"
            viewport={inViewOnce}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } } }}
          >
            {[
              { text: "Prête à écrire", className: "block", pad: "pb-1" },
              { text: "votre histoire ?", className: "block italic text-m3-primary", pad: "pb-2" },
            ].map((line) => (
              <span key={line.text} className={`block overflow-hidden ${line.pad}`}>
                <motion.span
                  className={line.className}
                  variants={{
                    hidden: { y: "105%" },
                    show: { y: 0, transition: spatialSlow },
                  }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </motion.h2>

          <motion.p
            className="type-body-l mx-auto mb-10 max-w-lg opacity-90"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 0.9, y: 0 }}
            viewport={inViewOnce}
            transition={{ y: { ...spatialSlow, delay: 0.3 }, opacity: { ...effectsSlow, delay: 0.3 } }}
          >
            Retrouvez un espace pour écrire, explorer vos émotions et revenir sur votre parcours.
          </motion.p>

          <motion.div
            className="mb-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={inViewOnce}
            transition={{ y: { ...spatialSlow, delay: 0.4 }, opacity: { ...effectsSlow, delay: 0.4 } }}
          >
            <Button href={session === "signed-in" ? "/dashboard" : "/auth/register"} size="l" icon={PenLine} trailingIcon={ArrowRight}>
              Commencer à écrire gratuitement
            </Button>
            <Button href="/contact" variant="text" size="l" icon={HelpCircle}>
              Une question ?
            </Button>
          </motion.div>

          {STORE_BUTTONS_VISIBLE && (
            <motion.div
              className="mb-10"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={inViewOnce}
              transition={{ y: { ...spatialSlow, delay: 0.5 }, opacity: { ...effectsSlow, delay: 0.5 } }}
            >
              <p className="type-title-s mb-4">Ou téléchargez l&apos;app sur votre téléphone</p>
              <StoreButtons />
            </motion.div>
          )}

          <Chip tone="primary" className="bg-m3-surface-container-lowest/60">
            Gratuit • Sans engagement • Sans pression
          </Chip>
        </div>
      </motion.div>
    </section>
  );
}
