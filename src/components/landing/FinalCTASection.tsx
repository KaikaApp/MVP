"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Heart, PenLine, ArrowRight, Sparkles } from "lucide-react";
import { Fireflies } from "./illustrations/Fireflies";

export function FinalCTASection() {
  return (
    <section className="py-24 md:py-32 relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(160deg, #fef2f4 0%, #fefdfb 30%, #f8f5ff 60%, #fef0f2 100%)",
        }}
      />

      {/* Decorative elements */}
      <div className="absolute top-1/4 -left-20 w-60 h-60 rounded-full bg-rose-200/30 blur-3xl" />
      <div className="absolute bottom-1/4 -right-20 w-60 h-60 rounded-full bg-lilas-200/30 blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-peach-200/20 blur-3xl" />
      <Fireflies count={10} className="opacity-50" />

      <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          {/* Heart icon */}
          <motion.div
            className="w-20 h-20 mx-auto mb-8 rounded-3xl flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, #fbb6c4 0%, #bfa3e6 100%)",
            }}
            whileHover={{ scale: 1.1, rotate: 10 }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <Heart className="w-10 h-10 text-white" />
          </motion.div>

          {/* Title */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-display text-text-primary mb-6">
            Prête à écrire<br />
            <span className="text-gradient-rose">votre histoire ?</span>
          </h2>

          {/* Description */}
          <p className="text-lg text-text-secondary mb-10 max-w-lg mx-auto leading-relaxed">
            Rejoignez des milliers de femmes qui ont choisi Kaika
            comme refuge pour explorer leurs émotions et cultiver leur bien-être.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
            <Link href="/auth/register">
              <motion.button
                className="group flex items-center gap-3 px-8 py-4 rounded-full font-medium text-white shadow-rose"
                style={{
                  background: "linear-gradient(135deg, #c9a3ab 0%, #b38b94 50%, #a584d6 100%)",
                  backgroundSize: "200% 200%",
                }}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
              >
                <PenLine className="w-5 h-5" />
                Commencer à écrire gratuitement
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </Link>
            <Link href="/contact">
              <motion.button
                className="flex items-center gap-2 px-6 py-4 text-text-secondary font-medium hover:text-dusty transition-colors"
                whileHover={{ scale: 1.02 }}
              >
                Une question ?
              </motion.button>
            </Link>
          </div>

          {/* Reassurance */}
          <motion.div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 backdrop-blur-sm border border-rose-100/50 text-sm text-text-muted"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            <Sparkles className="w-4 h-4 text-gold-400" />
            <span>Gratuit • Sans engagement • Sans pression</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

