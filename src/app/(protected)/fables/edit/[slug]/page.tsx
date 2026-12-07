"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowLeft, BookX, Pencil } from "lucide-react";
import { Button } from "@/components/m3/ui/button";
import { PageHeader, ShapeBadge, Skeleton, enterUp } from "@/components/m3";
import { FableEditor } from "@/components/fables/FableEditor";
import { useFablesStore } from "@/lib/stores/fables";
import { createClient } from "@/lib/supabase/client";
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
  const [isAuthor, setIsAuthor] = useState(false);

  useEffect(() => {
    const loadFable = async () => {
      const fable = await fetchFableBySlug(slug);
      if (fable) {
        // Seul l'auteur peut modifier (la RLS refuserait de toute façon
        // l'écriture, mais l'éditeur ne doit pas s'ouvrir pour autrui).
        const {
          data: { user },
        } = await createClient().auth.getUser();
        setIsAuthor(Boolean(user && user.id === fable.author_id));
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
      <div className="space-y-6" role="status" aria-label="Chargement de la fable">
        <div className="flex items-center gap-4">
          <Skeleton className="h-12 w-12" />
          <Skeleton className="h-14 w-14" />
          <div className="space-y-2">
            <Skeleton className="h-8 w-48 rounded-[12px]" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        <Skeleton className="h-96 rounded-[28px]" />
      </div>
    );
  }

  if (!currentFable || currentFable.slug !== slug || !isAuthor) {
    return (
      <motion.div className="py-16 text-center" {...enterUp(0.05)}>
        <motion.div className="mx-auto mb-6 w-fit" initial="rest" animate="rest" whileHover="hover">
          <ShapeBadge shape="cookie9" tone="tertiary" className="h-20 w-20">
            <BookX className="h-8 w-8" aria-hidden="true" />
          </ShapeBadge>
        </motion.div>
        <h2 className="mb-2 type-headline-m text-m3-on-surface">
          Fable introuvable
        </h2>
        <p className="mb-6 type-body-l text-m3-on-surface-variant">
          Cette fable n&apos;existe pas ou vous n&apos;avez pas les droits pour la modifier.
        </p>
        <Button asChild>
          <Link href="/fables/mine">
            <ArrowLeft aria-hidden="true" />
            Retour à mes fables
          </Link>
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        className="mb-2"
        backHref="/fables/mine"
        backLabel="Retour à mes fables"
        icon={<Pencil className="h-6 w-6" aria-hidden="true" />}
        shape="flower"
        tone="primary"
        title="Modifier la fable"
        subtitle={currentFable.title}
      />

      <FableEditor
        initialFable={currentFable}
        initialChapters={chapters}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    </div>
  );
}
