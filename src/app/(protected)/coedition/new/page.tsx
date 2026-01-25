"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, 
  Loader2,
  Feather,
  Users2,
  Eye,
  MessageSquare,
  Edit3,
  Check,
  Palette,
  ArrowRight
} from "lucide-react";
import { useCoeditionStore } from "@/lib/stores/coedition";
import { PROJECT_COLORS, type Permission } from "@/lib/coedition/types";

export default function NewProjectPage() {
  const router = useRouter();
  const { createProject } = useCoeditionStore();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [defaultPermission, setDefaultPermission] = useState<Permission>("view");
  const [coverColor, setCoverColor] = useState<string>(PROJECT_COLORS[0]);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState(1);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError("Le titre est requis");
      return;
    }

    setIsCreating(true);
    setError(null);

    try {
      const projectId = await createProject({
        title: title.trim(),
        description: description.trim() || undefined,
        default_permission: defaultPermission,
        cover_color: coverColor,
        status: "active",
      });

      if (projectId) {
        router.push(`/coedition/${projectId}`);
      } else {
        setError("Erreur lors de la création du projet");
      }
    } catch {
      setError("Une erreur est survenue");
    } finally {
      setIsCreating(false);
    }
  };

  const permissionOptions = [
    {
      value: "view" as Permission,
      label: "Lecture",
      description: "Les invités peuvent uniquement lire le contenu",
      icon: Eye,
      color: "from-slate-500 to-slate-600",
    },
    {
      value: "comment" as Permission,
      label: "Commentaire",
      description: "Les invités peuvent lire et laisser des commentaires",
      icon: MessageSquare,
      color: "from-amber-500 to-orange-500",
    },
    {
      value: "edit" as Permission,
      label: "Édition",
      description: "Les invités peuvent modifier le contenu",
      icon: Edit3,
      color: "from-emerald-500 to-teal-500",
    },
  ];

  const canProceed = step === 1 ? title.trim().length > 0 : true;

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link
            href="/coedition"
            className="inline-flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors mb-6 group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Retour aux projets</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-xl shadow-violet-500/25">
              <Feather className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-semibold text-slate-900">
                Nouveau projet
              </h1>
              <p className="text-slate-500">
                Créez un espace pour collaborer avec votre équipe
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stepper */}
        <motion.div 
          className="flex items-center justify-center gap-4 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
        >
          {[1, 2].map((s) => (
            <button
              key={s}
              onClick={() => s < step && setStep(s)}
              className={`flex items-center gap-2 ${s <= step ? 'cursor-pointer' : 'cursor-default'}`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300 ${
                s === step 
                  ? 'bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30' 
                  : s < step 
                    ? 'bg-emerald-500 text-white' 
                    : 'bg-slate-200 text-slate-500'
              }`}>
                {s < step ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${s === step ? 'text-slate-800' : 'text-slate-400'}`}>
                {s === 1 ? 'Informations' : 'Permissions'}
              </span>
            </button>
          ))}
        </motion.div>

        {/* Card principale */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200/50 shadow-2xl shadow-slate-200/50 overflow-hidden"
        >
          {/* Preview du projet */}
          <div 
            className="relative h-40 overflow-hidden transition-colors duration-500"
            style={{ backgroundColor: coverColor }}
          >
            <div 
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/10" />
            
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <motion.h2 
                className="text-2xl font-display font-semibold text-white"
                key={title || "placeholder"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {title || "Titre de votre projet"}
              </motion.h2>
              {description && (
                <motion.p 
                  className="text-white/80 text-sm mt-1 line-clamp-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {description}
                </motion.p>
              )}
            </div>
          </div>

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="p-6 md:p-8 space-y-6">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  {/* Couleur */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                      <Palette className="w-4 h-4" />
                      Couleur du projet
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {PROJECT_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setCoverColor(color)}
                          className={`relative w-10 h-10 rounded-xl transition-all duration-300 ${
                            coverColor === color 
                              ? "ring-2 ring-offset-2 ring-violet-500 scale-110 shadow-lg" 
                              : "hover:scale-105"
                          }`}
                          style={{ backgroundColor: color }}
                        >
                          {coverColor === color && (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="absolute inset-0 flex items-center justify-center"
                            >
                              <Check className="w-5 h-5 text-white drop-shadow-md" />
                            </motion.div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Titre */}
                  <div>
                    <label htmlFor="title" className="block text-sm font-semibold text-slate-700 mb-2">
                      Titre du projet <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ex: Roman d'aventure, Recueil de poèmes..."
                      className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400"
                      maxLength={255}
                      autoFocus
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-slate-700 mb-2">
                      Description <span className="text-slate-400 font-normal">(optionnelle)</span>
                    </label>
                    <textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Décrivez brièvement votre projet pour vos collaborateurs..."
                      rows={3}
                      className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500 focus:bg-white transition-all text-slate-800 placeholder:text-slate-400 resize-none"
                    />
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  {/* Permissions */}
                  <div>
                    <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
                      <Users2 className="w-4 h-4" />
                      Droits par défaut des invités
                    </label>
                    <div className="grid grid-cols-1 gap-3">
                      {permissionOptions.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setDefaultPermission(option.value)}
                          className={`relative p-4 rounded-xl border-2 text-left transition-all duration-300 ${
                            defaultPermission === option.value
                              ? "border-violet-500 bg-violet-50/50 shadow-lg shadow-violet-500/10"
                              : "border-slate-200 bg-white hover:border-violet-200 hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center flex-shrink-0`}>
                              <option.icon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <p className={`font-semibold ${
                                defaultPermission === option.value ? "text-violet-700" : "text-slate-800"
                              }`}>
                                {option.label}
                              </p>
                              <p className="text-sm text-slate-500 mt-0.5">
                                {option.description}
                              </p>
                            </div>
                            {defaultPermission === option.value && (
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="w-6 h-6 rounded-full bg-violet-500 flex items-center justify-center flex-shrink-0"
                              >
                                <Check className="w-4 h-4 text-white" />
                              </motion.div>
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Erreur */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-rose-500" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="flex gap-4 pt-4">
              {step === 2 && (
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-semibold transition-colors"
                >
                  Retour
                </button>
              )}
              
              {step === 1 ? (
                <button
                  type="button"
                  onClick={() => canProceed && setStep(2)}
                  disabled={!canProceed}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 disabled:shadow-none"
                >
                  <span>Continuer</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isCreating || !title.trim()}
                  className="flex-1 py-3.5 px-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 disabled:from-slate-300 disabled:to-slate-300 text-white rounded-xl font-semibold transition-all flex items-center justify-center gap-2 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 disabled:shadow-none"
                >
                  {isCreating ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Création...</span>
                    </>
                  ) : (
                    <>
                      <Feather className="w-5 h-5" />
                      <span>Créer le projet</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
