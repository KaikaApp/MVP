"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Share2, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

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
    <Card className="border-0 shadow-premium bg-gradient-to-br from-white via-rose-50/30 to-lilas-50/30 overflow-hidden">
      <CardContent className="p-8">
        {/* Animation de particules subtiles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-dusty/20"
              initial={{ opacity: 0, y: 100 }}
              animate={{
                opacity: [0, 0.6, 0],
                y: [-20, -100],
                x: [0, Math.random() * 40 - 20],
              }}
              transition={{
                duration: 4,
                delay: i * 0.8,
                repeat: Infinity,
                ease: "easeOut",
              }}
              style={{ left: `${20 + i * 15}%` }}
            />
          ))}
        </div>

        <div className="relative text-center">
          {/* Titre */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-dusty/10 to-lilas-200/30 mb-3">
              <Sparkles className="w-4 h-4 text-dusty" />
              <span className="text-sm font-medium text-dusty">
                Ton code complice
              </span>
            </div>
            <p className="text-sm text-text-muted">
              Partage ce code avec la personne de confiance
            </p>
          </motion.div>

          {/* Code */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="mb-6"
          >
            <div className="inline-flex items-center gap-1 px-6 py-4 rounded-2xl bg-white shadow-soft border border-cream-200">
              {code.split("").map((char, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="font-mono text-3xl font-bold text-text-primary tracking-wider"
                >
                  {char}
                </motion.span>
              ))}
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-3"
          >
            <motion.button
              onClick={handleCopy}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-white shadow-soft border border-cream-200 text-sm font-medium text-text-secondary hover:border-dusty/30 transition-colors"
            >
              <AnimatePresence mode="wait">
                {copied ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center gap-2 text-emerald-500"
                  >
                    <Check className="w-4 h-4" />
                    <span>Copié !</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="copy"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copier</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            <motion.button
              onClick={handleShare}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-dusty to-plum-400 text-white text-sm font-medium shadow-rose"
            >
              <Share2 className="w-4 h-4" />
              <span>Partager</span>
            </motion.button>
          </motion.div>

          {/* Info expiration */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="mt-6 text-xs text-text-light"
          >
            Ce code expire dans 72 heures
          </motion.p>
        </div>
      </CardContent>
    </Card>
  );
}

