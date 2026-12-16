"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Image as ImageIcon, Upload, X, Loader2, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { spatialDefault, spatialFast, effectsDefault } from "@/components/m3";

/**
 * Formats acceptés par le bucket fable-covers (allowed_mime_types, migration
 * 20261217100700_low_severity_fixes) : le serveur refuse tout le reste, GIF
 * et SVG compris.
 */
const COVER_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];

interface ImageUploadProps {
  value?: string;
  onChange: (url: string | undefined) => void;
  className?: string;
}

export function ImageUpload({ value, onChange, className }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(async (file: File) => {
    // Validation
    if (!COVER_MIME_TYPES.includes(file.type)) {
      setError("L'image doit être au format JPG, PNG, WebP ou HEIC");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("L'image ne doit pas dépasser 5 MB");
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        setError("Vous devez être connecté");
        return;
      }

      // Générer un nom unique pour le fichier
      const fileExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      // Upload vers Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("fable-covers")
        .upload(fileName, file, {
          cacheControl: "3600",
          upsert: false,
        });

      if (uploadError) {
        console.error("Erreur upload:", uploadError);
        setError("Erreur lors de l'upload. Veuillez réessayer.");
        return;
      }

      // Récupérer l'URL publique
      const { data: { publicUrl } } = supabase.storage
        .from("fable-covers")
        .getPublicUrl(fileName);

      onChange(publicUrl);
    } catch (err) {
      console.error("Erreur:", err);
      setError("Une erreur est survenue");
    } finally {
      setIsUploading(false);
    }
  }, [onChange]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleUpload(file);
    }
  }, [handleUpload]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleUpload(file);
    }
    // Reset input pour permettre de re-sélectionner le même fichier
    e.target.value = "";
  }, [handleUpload]);

  const handleRemove = useCallback(async () => {
    if (!value) return;

    try {
      const supabase = createClient();
      
      // Extraire le chemin du fichier depuis l'URL
      const url = new URL(value);
      const pathMatch = url.pathname.match(/\/fable-covers\/(.+)$/);
      
      if (pathMatch) {
        const filePath = pathMatch[1];
        await supabase.storage.from("fable-covers").remove([filePath]);
      }
    } catch (err) {
      console.error("Erreur suppression:", err);
    }

    onChange(undefined);
  }, [value, onChange]);

  return (
    <div className={cn("relative", className)}>
      <input
        ref={fileInputRef}
        type="file"
        accept={COVER_MIME_TYPES.join(",")}
        onChange={handleFileSelect}
        className="hidden"
        aria-hidden="true"
        tabIndex={-1}
      />

      <AnimatePresence mode="wait">
        {value ? (
          // Prévisualisation de l'image
          <motion.div
            key="preview"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ scale: spatialFast, opacity: effectsDefault }}
            className="group relative overflow-hidden rounded-[20px]"
          >
            <img
              src={value}
              alt="Couverture"
              className="h-48 w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
              <motion.button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                whileTap={{ scale: 0.95 }}
                transition={spatialFast}
                className="m3-btn state-layer inline-flex h-10 items-center gap-2 rounded-full bg-m3-surface-container-highest px-5 type-label-l text-m3-on-surface elev-2"
              >
                <Upload className="h-[18px] w-[18px]" aria-hidden="true" />
                Changer
              </motion.button>
              <motion.button
                type="button"
                onClick={handleRemove}
                aria-label="Retirer l'image de couverture"
                title="Retirer l'image"
                whileTap={{ scale: 0.9 }}
                transition={spatialFast}
                className="state-layer flex h-10 w-10 items-center justify-center rounded-full bg-m3-error text-m3-on-error elev-2"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </motion.button>
            </div>
          </motion.div>
        ) : (
          // Zone de dépôt
          <motion.button
            type="button"
            key="dropzone"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, borderRadius: isDragging ? 32 : 20 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: effectsDefault, borderRadius: spatialDefault }}
            onClick={() => fileInputRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            disabled={isUploading}
            aria-busy={isUploading || undefined}
            className={cn(
              "state-layer block w-full cursor-pointer border-2 border-dashed p-8 text-center transition-colors",
              isDragging
                ? "border-m3-primary bg-m3-primary-container/40"
                : "border-m3-outline-variant hover:border-m3-outline",
              isUploading && "pointer-events-none opacity-60"
            )}
          >
            {isUploading ? (
              <span className="flex flex-col items-center gap-3" role="status">
                <Loader2 className="h-10 w-10 animate-spin text-m3-primary" aria-hidden="true" />
                <span className="type-body-m text-m3-on-surface-variant">Upload en cours...</span>
              </span>
            ) : (
              <>
                <span className={cn(
                  "mx-auto mb-4 flex h-16 w-16 items-center justify-center transition-[border-radius,background-color] duration-300",
                  isDragging
                    ? "rounded-[20px] bg-m3-primary-container text-m3-on-primary-container"
                    : "rounded-full bg-m3-surface-container-highest text-m3-on-surface-variant"
                )}>
                  {isDragging ? (
                    <Upload className="h-8 w-8" aria-hidden="true" />
                  ) : (
                    <ImageIcon className="h-8 w-8" aria-hidden="true" />
                  )}
                </span>
                <span className="mb-1 block type-body-m text-m3-on-surface">
                  {isDragging 
                    ? "Déposez l'image ici" 
                    : "Glissez une image ou cliquez pour sélectionner"
                  }
                </span>
                <span className="block type-body-s text-m3-on-surface-variant">
                  PNG, JPG, WebP jusqu&apos;à 5 MB
                </span>
              </>
            )}
          </motion.button>
        )}
      </AnimatePresence>

      {/* Message d'erreur */}
      <AnimatePresence>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ y: spatialFast, opacity: effectsDefault }}
            className="mt-2 flex items-center gap-1.5 type-body-s text-m3-error"
          >
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
