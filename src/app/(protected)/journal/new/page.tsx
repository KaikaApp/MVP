"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useJournalStore } from "@/lib/stores/journal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedPage } from "@/components/app/animated-page";
import { MoodSelector } from "@/components/app/mood-selector";
import { ArrowLeft, Save, Sparkles } from "lucide-react";
import Link from "next/link";

export default function NewEntryPage() {
  const router = useRouter();
  const { createEntry, loading, error: storeError } = useJournalStore();
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [mood, setMood] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!content.trim()) {
      setError("Le contenu ne peut pas être vide");
      return;
    }

    console.log("[New Entry Page] Soumission du formulaire...");
    const entry = await createEntry({
      title: title.trim() || "Sans titre",
      content: content.trim(),
      mood,
    });

    if (entry) {
      console.log("[New Entry Page] Entrée créée avec succès, redirection vers:", entry.id);
      router.push(`/journal/${entry.id}`);
    } else {
      // Utiliser l'erreur du store si disponible, sinon un message générique
      const errorMessage = storeError || "Une erreur est survenue lors de la création de l'entrée.";
      console.error("[New Entry Page] Erreur lors de la création:", errorMessage);
      setError(errorMessage);
    }
  };

  return (
    <AnimatedPage>
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link href="/dashboard">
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
            <Sparkles className="w-6 h-6 text-kaika-lavender-500" />
            Nouvelle entrée
          </h1>
          <p className="text-sm text-kaika-slate-500">
            Exprime-toi librement
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="shadow-premium border-white/30 mb-6">
          <CardContent className="pt-6 space-y-6">
            {(error || storeError) && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm"
              >
                <div className="font-medium mb-1">Erreur lors de l'enregistrement</div>
                <div>{error || storeError}</div>
                {storeError?.includes("42P01") && (
                  <div className="mt-2 text-xs text-red-500">
                    💡 Astuce : Exécutez la migration SQL <code className="bg-red-100 px-1 rounded">create_journal_entries_table.sql</code> dans Supabase.
                  </div>
                )}
                {storeError?.includes("42501") && (
                  <div className="mt-2 text-xs text-red-500">
                    💡 Astuce : Vérifiez que les politiques RLS (Row Level Security) sont correctement configurées dans Supabase.
                  </div>
                )}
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
              <Textarea
                id="content"
                placeholder="Qu'est-ce qui te traverse l'esprit aujourd'hui ? Tes pensées, émotions, réflexions..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                autoResize
                className="min-h-[300px] text-base leading-relaxed"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center gap-3 justify-end">
          <Link href="/dashboard">
            <Button type="button" variant="ghost">
              Annuler
            </Button>
          </Link>
          <Button type="submit" variant="premium" loading={loading} className="gap-2">
            <Save className="w-4 h-4" />
            Enregistrer
          </Button>
        </div>
      </form>
    </AnimatedPage>
  );
}



