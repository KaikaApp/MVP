/**
 * Modèles proposés dans l'éditeur de notes (repris de l'ancien
 * « Nouvelle entrée » du journal web).
 */
import type { JournalTemplate } from "@/lib/journal/types";

export const NOTE_TEMPLATES: JournalTemplate[] = [
  {
    id: "journal-du-jour",
    label: "Journal du jour",
    html: `
      <h2>Ce que je ressens</h2>
      <p></p>
      <h2>Ce qui a compté aujourd’hui</h2>
      <ul><li></li><li></li><li></li></ul>
      <h2>Une petite victoire</h2>
      <p></p>
      <h2>Demain, je veux…</h2>
      <ul><li></li><li></li></ul>
    `,
  },
  {
    id: "gratitude",
    label: "Gratitude",
    html: `
      <h2>3 choses pour lesquelles je suis reconnaissant(e)</h2>
      <ol><li></li><li></li><li></li></ol>
      <h2>Pourquoi ça compte</h2>
      <p></p>
      <h2>Une intention pour demain</h2>
      <p></p>
    `,
  },
  {
    id: "projet",
    label: "Projet (clarté & next steps)",
    html: `
      <h2>Objectif</h2>
      <p></p>
      <h2>Où j’en suis</h2>
      <p></p>
      <h2>Prochaine action (15 min)</h2>
      <p></p>
      <h2>Blocages / questions</h2>
      <ul><li></li><li></li></ul>
    `,
  },
  {
    id: "brain-dump",
    label: "Brain dump (décharge mentale)",
    html: `
      <h2>Tout ce que j’ai en tête</h2>
      <ul><li></li><li></li><li></li><li></li><li></li></ul>
      <h2>Ce que je peux lâcher</h2>
      <p></p>
      <h2>Une chose à faire maintenant</h2>
      <p></p>
    `,
  },
];
