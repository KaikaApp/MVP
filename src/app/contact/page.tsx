"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { 
  Sparkles, 
  ArrowLeft, 
  Mail, 
  MessageCircle, 
  HelpCircle,
  Bug,
  Lightbulb,
  Heart,
  Send,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useState } from "react";

const contactReasons = [
  {
    id: "question",
    icon: HelpCircle,
    title: "Question générale",
    description: "Une question sur Kaika ou son fonctionnement",
    color: "kaika-lavender"
  },
  {
    id: "bug",
    icon: Bug,
    title: "Signaler un bug",
    description: "Un problème technique à nous remonter",
    color: "kaika-peach"
  },
  {
    id: "suggestion",
    icon: Lightbulb,
    title: "Suggestion",
    description: "Une idée pour améliorer Kaika",
    color: "kaika-mint"
  },
  {
    id: "partnership",
    icon: Heart,
    title: "Partenariat",
    description: "Proposition de collaboration",
    color: "kaika-cream"
  }
];

export default function ContactPage() {
  const [selectedReason, setSelectedReason] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const subject = formData.get("subject") as string;
    const message = formData.get("message") as string;

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          subject,
          message,
          reason: selectedReason,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Une erreur est survenue");
      }

      setIsSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue lors de l'envoi du message");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen">
        {/* Header */}
        <motion.header
          className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-6 flex items-center justify-between"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link href="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-soft">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-kaika-slate-800 tracking-tight">
              Kaika
            </span>
          </Link>
        </motion.header>

        {/* Success Message */}
        <main className="max-w-2xl mx-auto px-4 sm:px-6 py-32">
          <motion.div
            className="text-center"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <motion.div
              className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-kaika-mint-100 mb-8"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <CheckCircle className="w-12 h-12 text-kaika-mint-600" />
            </motion.div>
            <h1 className="text-3xl sm:text-4xl font-bold text-kaika-slate-800 mb-4">
              Message envoyé ! 💜
            </h1>
            <p className="text-xl text-kaika-slate-500 mb-8">
              Merci de nous avoir contactés. Nous vous répondrons dans les plus brefs délais.
            </p>
            <Link href="/">
              <Button variant="default" size="lg" className="rounded-xl gap-2">
                <ArrowLeft className="w-4 h-4" />
                Retour à l'accueil
              </Button>
            </Link>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <motion.header
        className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-6 flex items-center justify-between"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link href="/" className="flex items-center gap-3">
          <motion.div
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-kaika-lavender-400 via-kaika-peach-300 to-kaika-mint-400 flex items-center justify-center shadow-soft"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles className="w-5 h-5 text-white" />
          </motion.div>
          <span className="text-xl font-bold text-kaika-slate-800 tracking-tight">
            Kaika
          </span>
        </Link>

        <Link href="/">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Button>
        </Link>
      </motion.header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {/* Hero */}
          <div className="text-center mb-16">
            <motion.div
              className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-kaika-mint-100 to-kaika-lavender-100 mb-6"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
            >
              <MessageCircle className="w-10 h-10 text-kaika-mint-600" />
            </motion.div>
            <h1 className="text-4xl sm:text-5xl font-bold text-kaika-slate-800 mb-4">
              Nous contacter
            </h1>
            <p className="text-xl text-kaika-slate-500 max-w-2xl mx-auto">
              Une question, une suggestion ou simplement envie de discuter ? 
              Nous sommes là pour vous.
            </p>
          </div>

          <div className="grid lg:grid-cols-5 gap-12">
            {/* Contact Form */}
            <motion.div
              className="lg:col-span-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Reason Selection */}
                <div>
                  <Label className="text-base font-semibold text-kaika-slate-800 mb-4 block">
                    Pourquoi nous contactez-vous ?
                  </Label>
                  <div className="grid sm:grid-cols-2 gap-3">
                    {contactReasons.map((reason) => (
                      <motion.button
                        key={reason.id}
                        type="button"
                        onClick={() => setSelectedReason(reason.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-all ${
                          selectedReason === reason.id
                            ? `border-${reason.color}-400 bg-${reason.color}-50`
                            : "border-kaika-slate-100 bg-white hover:border-kaika-slate-200"
                        }`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl bg-${reason.color}-100 flex items-center justify-center flex-shrink-0`}>
                            <reason.icon className={`w-5 h-5 text-${reason.color}-600`} />
                          </div>
                          <div>
                            <p className="font-semibold text-kaika-slate-800">{reason.title}</p>
                            <p className="text-sm text-kaika-slate-500">{reason.description}</p>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name" className="text-kaika-slate-700">Votre nom</Label>
                    <Input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Marie Dupont"
                      required
                      className="mt-2 rounded-xl border-kaika-slate-200 focus:border-kaika-lavender-400"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-kaika-slate-700">Votre email</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="marie@exemple.com"
                      required
                      className="mt-2 rounded-xl border-kaika-slate-200 focus:border-kaika-lavender-400"
                    />
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <Label htmlFor="subject" className="text-kaika-slate-700">Sujet</Label>
                  <Input
                    id="subject"
                    name="subject"
                    type="text"
                    placeholder="De quoi souhaitez-vous nous parler ?"
                    required
                    className="mt-2 rounded-xl border-kaika-slate-200 focus:border-kaika-lavender-400"
                  />
                </div>

                {/* Message */}
                <div>
                  <Label htmlFor="message" className="text-kaika-slate-700">Votre message</Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder="Écrivez votre message ici..."
                    rows={6}
                    required
                    className="mt-2 rounded-xl border-kaika-slate-200 focus:border-kaika-lavender-400 resize-none"
                  />
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-50 border border-red-200 rounded-xl p-4"
                  >
                    <p className="text-red-700 text-sm">{error}</p>
                  </motion.div>
                )}

                {/* Submit */}
                <Button
                  type="submit"
                  variant="premium"
                  size="lg"
                  className="w-full rounded-xl gap-2"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <motion.div
                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      Envoyer le message
                    </>
                  )}
                </Button>
              </form>
            </motion.div>

            {/* Sidebar */}
            <motion.div
              className="lg:col-span-2 space-y-6"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
            >
              {/* Direct Contact */}
              <div className="bg-gradient-to-br from-kaika-lavender-50 to-kaika-peach-50 rounded-3xl p-6 border border-kaika-lavender-100">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center shadow-soft">
                    <Mail className="w-6 h-6 text-kaika-lavender-600" />
                  </div>
                  <h3 className="text-xl font-bold text-kaika-slate-800">Email direct</h3>
                </div>
                <p className="text-kaika-slate-600 mb-4">
                  Préférez-vous nous écrire directement ?
                </p>
                <a href="mailto:contact@kaika.app" className="inline-flex items-center gap-2 text-kaika-lavender-600 font-semibold hover:underline">
                  contact@kaika.app
                </a>
              </div>

              {/* Response Time */}
              <div className="bg-white rounded-3xl p-6 border border-kaika-slate-100 shadow-soft">
                <h3 className="font-bold text-kaika-slate-800 mb-2">⏱️ Délai de réponse</h3>
                <p className="text-kaika-slate-600 text-sm leading-relaxed">
                  Nous nous efforçons de répondre à tous les messages sous <strong>24 à 48 heures</strong> (jours ouvrés).
                </p>
              </div>

              {/* FAQ Link */}
              <div className="bg-white rounded-3xl p-6 border border-kaika-slate-100 shadow-soft">
                <h3 className="font-bold text-kaika-slate-800 mb-2">❓ Questions fréquentes</h3>
                <p className="text-kaika-slate-600 text-sm leading-relaxed mb-4">
                  La réponse à votre question se trouve peut-être dans notre FAQ.
                </p>
                <Button variant="outline" size="sm" className="rounded-xl w-full" disabled>
                  FAQ (bientôt disponible)
                </Button>
              </div>

              {/* Social Links */}
              <div className="bg-white rounded-3xl p-6 border border-kaika-slate-100 shadow-soft">
                <h3 className="font-bold text-kaika-slate-800 mb-4">🌐 Suivez-nous</h3>
                <div className="flex gap-3">
                  <a 
                    href="#" 
                    className="w-10 h-10 rounded-xl bg-kaika-slate-100 hover:bg-kaika-lavender-100 flex items-center justify-center transition-colors"
                    aria-label="Twitter"
                  >
                    <svg className="w-5 h-5 text-kaika-slate-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                    </svg>
                  </a>
                  <a 
                    href="#" 
                    className="w-10 h-10 rounded-xl bg-kaika-slate-100 hover:bg-kaika-peach-100 flex items-center justify-center transition-colors"
                    aria-label="Instagram"
                  >
                    <svg className="w-5 h-5 text-kaika-slate-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                    </svg>
                  </a>
                  <a 
                    href="#" 
                    className="w-10 h-10 rounded-xl bg-kaika-slate-100 hover:bg-kaika-mint-100 flex items-center justify-center transition-colors"
                    aria-label="LinkedIn"
                  >
                    <svg className="w-5 h-5 text-kaika-slate-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                    </svg>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Links */}
          <motion.div
            className="mt-16 flex flex-wrap gap-4 justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <Link href="/legal">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Mentions légales
              </Button>
            </Link>
            <Link href="/privacy">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                Politique de confidentialité
              </Button>
            </Link>
            <Link href="/terms">
              <Button variant="ghost" size="sm" className="text-kaika-slate-500">
                CGU
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}



