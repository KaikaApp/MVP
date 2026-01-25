"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FableEditor } from "@/components/fables/FableEditor";
import { useFablesStore } from "@/lib/stores/fables";
import type { Fable } from "@/lib/fables/types";

interface EditFablePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default function EditFablePage({ params }: EditFablePageProps) {
  const { slug } = use(params);
  const router = useRouter();
  const { currentFable, chapters, fetchFableBySlug, fetchChapters } = useFablesStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFable = async () => {
      const fable = await fetchFableBySlug(slug);
      if (fable) {
        await fetchChapters(fable.id);
      }
      setLoading(false);
    };
    
    loadFable();
  }, [slug, fetchFableBySlug, fetchChapters]);

  const handleSave = (fable: Fable) => {
    if (fable.is_published) {
      router.push(`/fables/${fable.slug}`);
    } else {
      router.push("/fables/mine");
    }
  };

  const handleCancel = () => {
    router.push("/fables/mine");
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-cream-100 shimmer" />
          <div className="space-y-2">
            <div className="w-48 h-8 rounded bg-cream-100 shimmer" />
            <div className="w-32 h-4 rounded bg-cream-100 shimmer" />
          </div>
        </div>
        <div className="h-96 rounded-2xl bg-cream-100 shimmer" />
      </div>
    );
  }

  if (!currentFable) {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-rose-50 flex items-center justify-center">
          <span className="text-4xl">📚</span>
        </div>
        <h2 className="font-serif text-2xl text-text-primary mb-2">
          Fable introuvable
        </h2>
        <p className="text-text-muted mb-6">
          Cette fable n&apos;existe pas ou vous n&apos;avez pas les droits pour la modifier.
        </p>
        <Link
          href="/fables/mine"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-dusty text-white font-medium shadow-rose hover:shadow-lg transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à mes fables
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <Link
          href="/fables/mine"
          className="p-2 rounded-full hover:bg-cream-100 text-text-muted hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-serif text-3xl text-text-primary">
            Modifier la fable
          </h1>
          <p className="text-text-muted">
            {currentFable.title}
          </p>
        </div>
      </motion.header>

      <FableEditor
        initialFable={currentFable}
        initialChapters={chapters}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}




