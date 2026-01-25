"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  PenLine, 
  Eye, 
  EyeOff, 
  Edit3, 
  Trash2, 
  Clock,
  Heart,
  ArrowLeft,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useFablesStore } from "@/lib/stores/fables";
import { FABLE_CATEGORIES } from "@/lib/fables/types";

export default function MyFablesPage() {
  const router = useRouter();
  const { myFables, loading, fetchMyFables, deleteFable, publishFable, unpublishFable } = useFablesStore();

  useEffect(() => {
    fetchMyFables();
  }, [fetchMyFables]);

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette fable ?")) {
      await deleteFable(id);
    }
  };

  const handleTogglePublish = async (id: string, isPublished: boolean) => {
    if (isPublished) {
      await unpublishFable(id);
    } else {
      await publishFable(id);
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Link
            href="/fables"
            className="p-2 rounded-full hover:bg-cream-100 text-text-muted hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-serif text-3xl text-text-primary"
            >
              Mes fables
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-text-muted text-sm"
            >
              {myFables.length} fable{myFables.length !== 1 ? "s" : ""}
            </motion.p>
          </div>
        </div>

        <Link
          href="/fables/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-dusty to-dusty-dark text-white text-sm font-medium shadow-rose hover:shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          Nouvelle fable
        </Link>
      </header>

      {/* Liste des fables */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass rounded-2xl p-5 border border-cream-200/50">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-xl bg-cream-100 shimmer" />
                <div className="flex-1 space-y-3">
                  <div className="w-32 h-4 rounded bg-cream-100 shimmer" />
                  <div className="w-full h-6 rounded bg-cream-100 shimmer" />
                  <div className="w-48 h-4 rounded bg-cream-100 shimmer" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : myFables.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-16"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-dusty-light/30 to-lilas-200/30 flex items-center justify-center">
            <PenLine className="w-10 h-10 text-dusty" />
          </div>
          <h3 className="font-serif text-xl text-text-primary mb-2">
            Aucune fable pour le moment
          </h3>
          <p className="text-text-muted text-sm mb-6 max-w-sm mx-auto">
            Commencez à écrire votre première histoire et partagez-la avec la communauté.
          </p>
          <Link
            href="/fables/new"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-dusty text-white font-medium shadow-rose hover:shadow-lg transition-all"
          >
            <PenLine className="w-5 h-5" />
            Écrire ma première fable
          </Link>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {myFables.map((fable, index) => {
            const category = FABLE_CATEGORIES.find(c => c.value === fable.category);
            
            return (
              <motion.div
                key={fable.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="glass rounded-2xl p-5 border border-cream-200/50 hover:shadow-soft transition-all group"
              >
                <div className="flex items-start gap-4">
                  {/* Image */}
                  {fable.cover_image ? (
                    <img
                      src={fable.cover_image}
                      alt={fable.title}
                      className="w-20 h-20 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-dusty-light/30 to-lilas-200/30 flex items-center justify-center">
                      <span className="text-2xl">{category?.emoji}</span>
                    </div>
                  )}

                  {/* Contenu */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                        fable.is_published
                          ? "bg-green-100 text-green-600"
                          : "bg-gold-200 text-gold-600"
                      )}>
                        {fable.is_published ? (
                          <>
                            <Eye className="w-3 h-3" />
                            Publié
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3" />
                            Brouillon
                          </>
                        )}
                      </span>
                      <span className="text-xs text-text-muted">
                        {category?.emoji} {category?.label}
                      </span>
                    </div>

                    <h3 className="font-serif text-lg text-text-primary mb-1 truncate">
                      {fable.title}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-text-muted">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {fable.reading_time} min
                      </span>
                      {fable.is_published && (
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3" />
                          {fable.likes_count}
                        </span>
                      )}
                      <span>
                        Modifié le {new Date(fable.updated_at).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={`/fables/edit/${fable.slug}`}
                      className="p-2 rounded-lg hover:bg-cream-100 text-text-muted hover:text-dusty transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleTogglePublish(fable.id, fable.is_published)}
                      className={cn(
                        "p-2 rounded-lg transition-colors",
                        fable.is_published
                          ? "hover:bg-gold-100 text-text-muted hover:text-gold-500"
                          : "hover:bg-green-50 text-text-muted hover:text-green-500"
                      )}
                      title={fable.is_published ? "Dépublier" : "Publier"}
                    >
                      {fable.is_published ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(fable.id)}
                      className="p-2 rounded-lg hover:bg-rose-50 text-text-muted hover:text-rose-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}




