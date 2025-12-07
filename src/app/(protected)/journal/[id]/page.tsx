"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { useJournalStore } from "@/lib/stores/journal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { AnimatedPage } from "@/components/app/animated-page";
import { MoodBadge } from "@/components/app/mood-selector";
import { formatDate } from "@/lib/utils";
import { ArrowLeft, Edit2, Trash2, Calendar } from "lucide-react";

export default function EntryViewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const { currentEntry, loading, fetchEntry, deleteEntry } = useJournalStore();
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchEntry(id);
  }, [id, fetchEntry]);

  const handleDelete = async () => {
    setDeleting(true);
    const success = await deleteEntry(id);
    if (success) {
      router.push("/dashboard");
    }
    setDeleting(false);
  };

  if (loading && !currentEntry) {
    return (
      <AnimatedPage>
        <div className="space-y-6">
          {/* Skeleton */}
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
                <div className="w-full h-6 bg-kaika-slate-100 rounded shimmer" />
                <div className="w-3/4 h-6 bg-kaika-slate-100 rounded shimmer" />
                <div className="w-5/6 h-6 bg-kaika-slate-100 rounded shimmer" />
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
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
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
            <h1 className="text-2xl font-bold text-kaika-slate-800">
              {currentEntry.title || "Sans titre"}
            </h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="flex items-center gap-1.5 text-sm text-kaika-slate-400">
                <Calendar className="w-4 h-4" />
                {formatDate(currentEntry.created_at)}
              </span>
              {currentEntry.mood && <MoodBadge mood={currentEntry.mood} />}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link href={`/journal/${id}/edit`}>
            <Button variant="outline" size="sm" className="gap-2">
              <Edit2 className="w-4 h-4" />
              <span className="hidden sm:inline">Modifier</span>
            </Button>
          </Link>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Supprimer cette entrée ?</DialogTitle>
                <DialogDescription>
                  Cette action est irréversible. L&apos;entrée sera définitivement supprimée.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="gap-2 sm:gap-0">
                <DialogClose asChild>
                  <Button variant="outline">Annuler</Button>
                </DialogClose>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  loading={deleting}
                >
                  Supprimer
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Content */}
      <Card className="shadow-premium border-white/30">
        <CardContent className="pt-6">
          <div className="prose prose-kaika max-w-none">
            <p className="text-kaika-slate-700 leading-relaxed whitespace-pre-wrap text-base">
              {currentEntry.content}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Updated timestamp */}
      {currentEntry.updated_at !== currentEntry.created_at && (
        <p className="text-xs text-kaika-slate-400 mt-4 text-right">
          Dernière modification : {formatDate(currentEntry.updated_at)}
        </p>
      )}
    </AnimatedPage>
  );
}



