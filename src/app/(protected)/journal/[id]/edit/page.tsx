"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useJournalStore } from "@/lib/stores/journal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { MoodSelector } from "@/components/app/mood-selector";
import { ArrowLeft, Save, Edit2 } from "lucide-react";
import { RichJournalEditor } from "@/components/journal/rich-journal-editor";
import type { JournalEditorMeta, JournalTemplate } from "@/lib/journal/types";
import { decodeJournalContent, encodeJournalContentRich, textToMinimalHtml } from "@/lib/journal/codec";

export default function EditEntryPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const { currentEntry, loading, fetchEntry, updateEntry } = useJournalStore();
  
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [initialHtml, setInitialHtml] = useState<string>("");
  const [html, setHtml] = useState("");
  const [text, setText] = useState("");
  const [meta, setMeta] = useState<JournalEditorMeta | null>(null);

  const templates: JournalTemplate[] = useMemo(
    () => [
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
    ],
    []
  );

  useEffect(() => {
    fetchEntry(id);
  }, [id, fetchEntry]);

  useEffect(() => {
    if (currentEntry) {
      setTitle(currentEntry.title || "");
      const decoded = decodeJournalContent(currentEntry.content);
      const nextHtml = decoded.html || textToMinimalHtml(decoded.text);
      setInitialHtml(nextHtml);
      setHtml(nextHtml);
      setText(decoded.text || "");
      setMeta(decoded.meta);
      setMood(currentEntry.mood || "");
    }
  }, [currentEntry]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    if (!text.trim()) {
      setError("Le contenu ne peut pas être vide");
      setSaving(false);
      return;
    }

    const entry = await updateEntry(id, {
      title: title.trim() || "Sans titre",
      content: encodeJournalContentRich({
        html,
        meta: meta || {
          fontFamily: "sans",
          fontSize: 16,
          lineHeight: 1.7,
          textAlign: "left",
          textColor: "#3d3028",
          highlightColor: "#ffe8db",
          themeId: "papier-cream",
          frameId: "none",
          bookmarks: [],
          ambience: { enabled: false, preset: "pluie", volume: 0.18 },
        },
      }),
      mood,
    });

    if (entry) {
      router.push(`/journal/${id}`);
    } else {
      setError("Une erreur est survenue lors de la modification");
    }
    setSaving(false);
  };

  if (loading && !currentEntry) {
    return (
      <AnimatedPage>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-kaika-slate-100 rounded-xl shimmer" />
            <div className="space-y-2">
              <div className="w-48 h-6 bg-kaika-slate-100 rounded shimmer" />
              <div className="w-24 h-4 bg-kaika-slate-100 rounded shimmer" />
            </div>
          </div>
          <Card className="shadow-premium border-white/30">
            <CardContent className="pt-6">
              <div className="space-y-4">
                <div className="w-full h-12 bg-kaika-slate-100 rounded-xl shimmer" />
                <div className="w-full h-32 bg-kaika-slate-100 rounded-xl shimmer" />
                <div className="w-full h-64 bg-kaika-slate-100 rounded-xl shimmer" />
              </div>
            </CardContent>
          </Card>
        </div>
      </AnimatedPage>
    );
  }

  if (!currentEntry) {
    return (
      <AnimatedPage>
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold text-kaika-slate-800 mb-2">
            Entrée non trouvée
          </h2>
          <p className="text-kaika-slate-500 mb-6">
            Cette entrée n&apos;existe pas ou a été supprimée.
          </p>
          <Link href="/dashboard">
            <Button variant="outline">Retour au dashboard</Button>
          </Link>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/journal/${id}`}>
          <motion.button
            className="w-10 h-10 rounded-xl bg-white border border-kaika-slate-200 flex items-center justify-center text-kaika-slate-500 hover:text-kaika-slate-700 hover:border-kaika-lavender-200 transition-all shadow-soft"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-kaika-slate-800 flex items-center gap-2">
            <Edit2 className="w-6 h-6 text-kaika-lavender-500" />
            Modifier l&apos;entrée
          </h1>
          <p className="text-sm text-kaika-slate-500">
            Apporte des modifications à ton entrée
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="shadow-premium border-white/30 mb-6">
          <CardContent className="pt-6 space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Titre (optionnel)</Label>
              <Input
                id="title"
                type="text"
                placeholder="Donne un titre à cette entrée..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-medium"
              />
            </div>

            {/* Mood */}
            <MoodSelector value={mood} onChange={setMood} />

            {/* Content */}
            <div className="space-y-2">
              <Label htmlFor="content">Contenu</Label>
              <div className="pt-2">
                <RichJournalEditor
                  initialHtml={initialHtml}
                  initialMeta={meta || undefined}
                  templates={templates}
                  placeholder="Qu'est-ce qui te traverse l'esprit aujourd'hui ?"
                  onChange={(v) => {
                    setHtml(v.html);
                    setText(v.text);
                    setMeta(v.meta);
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center gap-3 justify-end">
          <Link href={`/journal/${id}`}>
            <Button type="button" variant="ghost">
              Annuler
            </Button>
          </Link>
          <Button type="submit" variant="premium" loading={saving} className="gap-2">
            <Save className="w-4 h-4" />
            Sauvegarder
          </Button>
        </div>
      </form>
    </AnimatedPage>
  );
}



