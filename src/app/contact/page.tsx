"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Mail,
  MessageCircle,
  HelpCircle,
  Bug,
  Lightbulb,
  Heart,
  Loader2,
  Send,
  CheckCircle,
} from "lucide-react";
import { Button } from "@/components/landing/m3/Button";
import { MorphShape } from "@/components/landing/m3/MorphShape";
import { effectsFast, spatialDefault, spatialFast } from "@/components/landing/m3/motion";
import type { ShapeName } from "@/components/landing/m3/shapes";
import { SubpageShell } from "@/components/landing/site/SubpageShell";
import { DocLinks, PageHero } from "@/components/landing/site/DocBlocks";

const contactReasons: {
  id: string;
  icon: typeof HelpCircle;
  title: string;
  description: string;
  shape: ShapeName;
  container: string;
  ink: string;
}[] = [
  {
    id: "question",
    icon: HelpCircle,
    title: "Question générale",
    description: "Une question sur Kaika ou son fonctionnement",
    shape: "cookie9",
    container: "text-m3-primary-container",
    ink: "text-m3-on-primary-container",
  },
  {
    id: "bug",
    icon: Bug,
    title: "Signaler un bug",
    description: "Un problème technique à nous remonter",
    shape: "clover4",
    container: "text-m3-tertiary-container",
    ink: "text-m3-on-tertiary-container",
  },
  {
    id: "suggestion",
    icon: Lightbulb,
    title: "Suggestion",
    description: "Une idée pour améliorer Kaika",
    shape: "sunny",
    container: "text-m3-success-container",
    ink: "text-m3-on-success-container",
  },
  {
    id: "partnership",
    icon: Heart,
    title: "Partenariat",
    description: "Proposition de collaboration",
    shape: "flower",
    container: "text-m3-secondary-container",
    ink: "text-m3-on-secondary-container",
  },
];

/** Champ texte M3 « outlined » : la bordure passe en primary au focus. */
const fieldClass =
  "mt-2 block w-full rounded-m3-m border border-m3-outline bg-m3-surface-container-lowest px-4 type-body-l text-m3-on-surface placeholder:text-m3-on-surface-variant transition-colors duration-200 hover:border-m3-on-surface focus:border-m3-primary";
const labelClass = "type-label-l text-m3-on-surface-variant";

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
      <SubpageShell>
        <div className="mx-auto max-w-2xl py-16 text-center">
          <motion.div
            className="mx-auto mb-8 h-28 w-28"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={spatialDefault}
          >
            <MorphShape
              cycle={["cookie12", "flower", "sunny"]}
              interval={2600}
              spin={30}
              className="h-full w-full text-m3-success-container"
            >
              <CheckCircle className="h-12 w-12 text-m3-on-success-container" aria-hidden="true" />
            </MorphShape>
          </motion.div>
          <h1 className="type-display-m mb-4 text-m3-on-surface">Message envoyé ! 💜</h1>
          <p className="type-body-l mb-10 text-m3-on-surface-variant sm:text-lg">
            Merci de nous avoir contactés. Nous vous répondrons dans les plus brefs délais.
          </p>
          <Button href="/" size="l" icon={ArrowLeft}>
            Retour à l&apos;accueil
          </Button>
        </div>
      </SubpageShell>
    );
  }

  return (
    <SubpageShell>
      <div className="mx-auto max-w-5xl">
        <PageHero
          icon={MessageCircle}
          title="Nous contacter"
          description={
            <>
              Une question, une suggestion ou simplement envie de discuter ?
              Nous sommes là pour vous.
            </>
          }
        />

        <div className="grid gap-8 lg:grid-cols-5 lg:gap-10">
          {/* Formulaire */}
          <motion.div
            className="rounded-m3-xxl bg-m3-surface-container p-5 sm:p-8 lg:col-span-3"
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ y: { ...spatialDefault, delay: 0.25 }, opacity: { ...effectsFast, delay: 0.25 } }}
          >
            <form onSubmit={handleSubmit} className="space-y-7">
              {/* Motif */}
              <div>
                <p id="contact-reason-label" className="type-title-m mb-4 text-m3-on-surface">
                  Pourquoi nous contactez-vous ?
                </p>
                <div
                  className="grid gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-labelledby="contact-reason-label"
                >
                  {contactReasons.map((reason) => {
                    const selected = selectedReason === reason.id;
                    const Icon = reason.icon;
                    return (
                      <motion.button
                        key={reason.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSelectedReason(reason.id)}
                        className={`state-layer flex items-start gap-3 border-2 p-4 text-left transition-colors duration-200 ${
                          selected
                            ? "border-m3-secondary bg-m3-secondary-container text-m3-on-secondary-container"
                            : "border-transparent bg-m3-surface-container-lowest text-m3-on-surface"
                        }`}
                        initial={false}
                        animate={{ borderRadius: selected ? 28 : 16 }}
                        whileTap={{ scale: 0.97 }}
                        transition={spatialFast}
                        style={{ borderRadius: 16 }}
                      >
                        <MorphShape
                          shape={selected ? "circle" : reason.shape}
                          rotate={selected ? 45 : 0}
                          transition={spatialFast}
                          className={`h-10 w-10 shrink-0 ${reason.container}`}
                        >
                          <Icon className={`h-5 w-5 ${reason.ink}`} aria-hidden="true" />
                        </MorphShape>
                        <span>
                          <span className="type-title-m block">{reason.title}</span>
                          <span
                            className={`type-body-m block ${
                              selected ? "text-m3-on-secondary-container/80" : "text-m3-on-surface-variant"
                            }`}
                          >
                            {reason.description}
                          </span>
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Nom & email */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Votre nom
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Marie Dupont"
                    required
                    className={`${fieldClass} h-14`}
                  />
                </div>
                <div>
                  <label htmlFor="email" className={labelClass}>
                    Votre email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="marie@exemple.com"
                    required
                    className={`${fieldClass} h-14`}
                  />
                </div>
              </div>

              {/* Sujet */}
              <div>
                <label htmlFor="subject" className={labelClass}>
                  Sujet
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="De quoi souhaitez-vous nous parler ?"
                  required
                  className={`${fieldClass} h-14`}
                />
              </div>

              {/* Message */}
              <div>
                <label htmlFor="message" className={labelClass}>
                  Votre message
                </label>
                <textarea
                  id="message"
                  name="message"
                  placeholder="Écrivez votre message ici..."
                  rows={6}
                  required
                  className={`${fieldClass} resize-none py-3`}
                />
              </div>

              {/* Erreur */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    role="alert"
                    className="flex items-start gap-3 rounded-m3-l bg-m3-error-container p-4 text-m3-on-error-container"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ y: spatialFast, opacity: effectsFast }}
                  >
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <p className="type-body-m">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Envoi */}
              <Button
                type="submit"
                size="l"
                icon={isSubmitting ? undefined : Send}
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="inline-flex items-center gap-3">
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    Envoi en cours...
                  </span>
                ) : (
                  "Envoyer le message"
                )}
              </Button>
            </form>
          </motion.div>

          {/* Colonne latérale */}
          <motion.aside
            className="space-y-4 lg:col-span-2"
            initial="hidden"
            animate="show"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.35 } } }}
          >
            {/* Email direct */}
            <SideCard className="relative overflow-hidden bg-m3-primary-container text-m3-on-primary-container">
              <MorphShape
                cycle={["flower", "cookie9", "clover8"]}
                interval={4200}
                spin={24}
                className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 text-m3-primary/10"
              />
              <div className="relative">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-m3-l bg-m3-surface-container-lowest text-m3-primary">
                    <Mail className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h2 className="type-headline-s">Email direct</h2>
                </div>
                <p className="type-body-m mb-4 opacity-90">Préférez-vous nous écrire directement ?</p>
                <a
                  href="mailto:contact@kaika.fr"
                  className="type-title-m text-m3-primary underline-offset-4 hover:underline"
                >
                  contact@kaika.fr
                </a>
              </div>
            </SideCard>

            {/* Délai de réponse */}
            <SideCard className="bg-m3-surface-container">
              <h2 className="type-title-l mb-2 text-m3-on-surface">⏱️ Délai de réponse</h2>
              <p className="type-body-m text-m3-on-surface-variant">
                Nous nous efforçons de répondre à tous les messages sous{" "}
                <strong className="text-m3-on-surface">24 à 48 heures</strong> (jours ouvrés).
              </p>
            </SideCard>

            {/* FAQ (mêmes questions que le centre d'aide de l'app mobile) */}
            <SideCard className="bg-m3-surface-container">
              <h2 id="faq" className="type-title-l mb-2 text-m3-on-surface">❓ Questions fréquentes</h2>
              <p className="type-body-m mb-4 text-m3-on-surface-variant">
                La réponse à votre question se trouve peut-être ici.
              </p>
              <div className="space-y-2">
                {FAQ.map((item) => (
                  <details
                    key={item.question}
                    className="group rounded-m3-l bg-m3-surface-container-highest px-4 py-3"
                  >
                    <summary className="cursor-pointer list-none type-title-s text-m3-on-surface marker:hidden">
                      {item.question}
                    </summary>
                    <p className="mt-2 type-body-m text-m3-on-surface-variant">{item.answer}</p>
                  </details>
                ))}
              </div>
            </SideCard>

            {/* Réseaux */}
            <SideCard className="bg-m3-surface-container">
              <h2 className="type-title-l mb-4 text-m3-on-surface">🌐 Suivez-nous</h2>
              <div className="flex gap-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href="#"
                    className="state-layer flex h-12 w-12 items-center justify-center rounded-m3-l bg-m3-surface-container-highest text-m3-on-surface-variant transition-[border-radius] duration-300 hover:rounded-3xl hover:text-m3-primary"
                    aria-label={s.label}
                  >
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                  </a>
                ))}
              </div>
            </SideCard>
          </motion.aside>
        </div>

        <DocLinks
          links={[
            { href: "/legal", label: "Mentions légales" },
            { href: "/privacy", label: "Politique de confidentialité" },
            { href: "/terms", label: "CGU" },
          ]}
        />
      </div>
    </SubpageShell>
  );
}

/** Reprise du centre d'aide mobile (help_page.dart), adaptée au site. */
const FAQ: { question: string; answer: string }[] = [
  {
    question: "Comment créer une note ?",
    answer:
      "Choisissez « Nouvelle note » dans le menu. Vous pouvez ajouter un titre, le texte, une émotion, des tags, des photos, des mémos vocaux et des documents.",
  },
  {
    question: "Comment organiser mes notes avec les classeurs ?",
    answer:
      "Dans « Classeurs », créez des dossiers par thème (gratitude, réflexions, objectifs…), et des sous-dossiers si besoin. Pour ranger une note, choisissez son classeur dans l'éditeur.",
  },
  {
    question: "Mes notes sont-elles sauvegardées ?",
    answer:
      "Oui. Vos notes et leurs pièces jointes sont enregistrées sur votre compte. Vous les retrouvez sur le site et dans l'app mobile, sur tous vos appareils.",
  },
  {
    question: "Comment exporter mes notes ?",
    answer:
      "Allez dans Paramètres > Confidentialité > Exporter mes données. Vous pouvez exporter en PDF, en texte (.txt) ou en JSON. Chaque note peut aussi s'exporter depuis sa page.",
  },
  {
    question: "Qu'est-ce que le rappel d'écriture ?",
    answer:
      "C'est une notification quotidienne, à l'heure de votre choix, pour vous encourager à écrire. Elle arrive sur votre téléphone, par l'app mobile. Le réglage se fait dans Paramètres > Notifications, ici ou dans l'app.",
  },
  {
    question: "Qu'est-ce que Kaika+ ?",
    answer:
      "C'est l'abonnement que Kaika pourra proposer plus tard. Il n'est pas encore en vente : pour l'instant, Kaika est entièrement gratuit. Quand il ouvrira, il se prendra dans l'app mobile et les conditions d'utilisation diront ce qu'il contient.",
  },
  {
    question: "Comment supprimer mon compte ?",
    answer:
      "Allez dans Paramètres > Zone de danger > Supprimer mon compte. La suppression est immédiate et définitive : notes, pièces jointes, classeurs, conversations avec Emma, Kaidex, fables publiées et profil. Pensez à exporter vos écrits avant si vous voulez les garder.",
  },
];

function SideCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      className={`rounded-m3-xl p-6 ${className}`}
      variants={{
        hidden: { opacity: 0, x: 24 },
        show: { opacity: 1, x: 0, transition: { x: spatialDefault, opacity: effectsFast } },
      }}
    >
      {children}
    </motion.div>
  );
}

const socials = [
  {
    label: "Twitter",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "Instagram",
    path: "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
  },
  {
    label: "LinkedIn",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];
