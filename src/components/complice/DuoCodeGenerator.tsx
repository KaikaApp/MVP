"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Share2, Heart } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { MorphShape, enterUp, spatialFast, spatialDefault, effectsDefault } from "@/components/m3";

interface DuoCodeGeneratorProps {
  code: string;
  onShare?: () => void;
}

export function DuoCodeGenerator({ code, onShare }: DuoCodeGeneratorProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Fallback pour les navigateurs qui ne supportent pas clipboard
      const textArea = document.createElement("textarea");
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
    }
  };

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Rejoins-moi sur Kaika Complice",
          text: `Rejoins notre espace d'écriture complice avec ce code : ${code}`,
          url: `${window.location.origin}/complice/join?code=${code}`,
        });
      } catch {
        // User cancelled or share failed
      }
    } else {
      onShare?.();
    }
  };

  return (
    <section
      className="relative overflow-hidden rounded-[28px] bg-m3-surface-container-low p-6 text-m3-on-surface elev-1 sm:p-8"
      aria-labelledby="complice-code-title"
    >
      {/* Forme d'ambiance discrète */}
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-40 w-40 opacity-50" aria-hidden="true">
        <MorphShape cycle={["cookie12", "circle"]} interval={6000} spin={10} className="h-full w-full" pathClassName="fill-m3-primary-container" />
      </div>

      <div className="relative text-center">
        {/* Titre */}
        <motion.div {...enterUp(0.05, 10)} className="mb-6">
          <div className="mb-3 inline-flex h-8 items-center gap-2 rounded-full bg-m3-primary-container px-4 text-m3-on-primary-container">
            <Heart className="h-4 w-4" aria-hidden="true" />
            <h2 id="complice-code-title" className="type-label-l">
              Ton code complice
            </h2>
          </div>
          <p className="type-body-m text-m3-on-surface-variant">
            Partage ce code avec la personne de confiance
          </p>
        </motion.div>

        {/* Code */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ scale: { ...spatialDefault, delay: 0.15 }, opacity: { ...effectsDefault, delay: 0.15 } }}
          className="mb-6 flex justify-center"
        >
          <p className="flex flex-wrap justify-center gap-1.5 sm:gap-2" aria-label={`Code : ${code.split("").join(" ")}`}>
            {code.split("").map((char, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                initial={{ opacity: 0, y: 10, borderRadius: 24 }}
                animate={{ opacity: 1, y: 0, borderRadius: 14 }}
                transition={{ y: { ...spatialFast, delay: 0.25 + i * 0.05 }, borderRadius: { ...spatialDefault, delay: 0.25 + i * 0.05 }, opacity: { ...effectsDefault, delay: 0.25 + i * 0.05 } }}
                className="flex h-14 w-11 items-center justify-center bg-m3-surface-container-highest font-mono text-3xl font-bold text-m3-on-surface sm:h-16 sm:w-12"
              >
                {char}
              </motion.span>
            ))}
          </p>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...effectsDefault, delay: 0.45 }}
          className="flex flex-wrap items-center justify-center gap-3"
        >
          <Button variant="outline" size="lg" onClick={handleCopy}>
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={spatialFast}
                  className="flex items-center gap-2 text-m3-success"
                >
                  <Check aria-hidden="true" />
                  <span>Copié !</span>
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={spatialFast}
                  className="flex items-center gap-2"
                >
                  <Copy aria-hidden="true" />
                  <span>Copier</span>
                </motion.span>
              )}
            </AnimatePresence>
          </Button>

          <span className="sr-only" aria-live="polite">
            {copied ? "Code copié" : ""}
          </span>

          <Button size="lg" onClick={handleShare}>
            <Share2 aria-hidden="true" />
            <span>Partager</span>
          </Button>
        </motion.div>

        {/* Validité : comme sur mobile, le code vaut jusqu'à ce que le duo soit complet. */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...effectsDefault, delay: 0.6 }}
          className="mt-6 type-body-s text-m3-on-surface-variant"
        >
          Ce code reste valable jusqu&apos;à ce que ton complice te rejoigne
        </motion.p>
      </div>
    </section>
  );
}
