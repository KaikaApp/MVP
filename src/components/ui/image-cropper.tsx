"use client";

import { useState, useRef, useCallback } from "react";
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Image as ImageIcon, Trash2 } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

interface ImageCropperProps {
  onImageCropped: (croppedImageUrl: string) => void;
  onCancel: () => void;
  aspectRatio?: number; // e.g., 1 for square, 3/4 for portrait
  circularCrop?: boolean;
  title?: string;
  maxSizeKB?: number;
}

function centerAspectCrop(
  mediaWidth: number,
  mediaHeight: number,
  aspect: number
) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export function ImageCropper({
  onImageCropped,
  onCancel,
  aspectRatio = 1,
  circularCrop = false,
  title = "Rogner l'image",
  maxSizeKB = 500,
}: ImageCropperProps) {
  const [imgSrc, setImgSrc] = useState<string>("");
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [isDragging, setIsDragging] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const reader = new FileReader();
      reader.addEventListener("load", () => {
        setImgSrc(reader.result?.toString() || "");
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, aspectRatio));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.addEventListener("load", () => {
          setImgSrc(reader.result?.toString() || "");
        });
        reader.readAsDataURL(file);
      }
    }
  };

  const getCroppedImg = useCallback(async (): Promise<string> => {
    const image = imgRef.current;
    if (!image || !completedCrop) {
      throw new Error("Image ou crop non défini");
    }

    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Impossible de créer le contexte canvas");
    }

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    // Convert to WebP for better compression
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("Erreur lors de la création du blob"));
            return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve(reader.result as string);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        },
        "image/webp",
        0.85
      );
    });
  }, [completedCrop]);

  const handleConfirm = async () => {
    try {
      const croppedImageUrl = await getCroppedImg();
      onImageCropped(croppedImageUrl);
    } catch (error) {
      console.error("Erreur lors du rognage:", error);
    }
  };

  const handleReset = () => {
    setImgSrc("");
    setCrop(undefined);
    setCompletedCrop(undefined);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {title}
        </h3>
        {imgSrc && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-zinc-500 hover:text-red-500"
          >
            <Trash2 className="w-4 h-4 mr-1" />
            Supprimer
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait">
        {!imgSrc ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={cn(
              "relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer",
              isDragging
                ? "border-kaika-lavender-400 bg-kaika-lavender-50 dark:bg-kaika-lavender-900/20"
                : "border-zinc-200 dark:border-zinc-700 hover:border-kaika-lavender-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
          >
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={onSelectFile}
              className="hidden"
            />
            <motion.div
              animate={{ y: isDragging ? -5 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-kaika-lavender-100 dark:bg-kaika-lavender-900/30 flex items-center justify-center">
                <Upload className="w-6 h-6 text-kaika-lavender-500" />
              </div>
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                {isDragging ? "Dépose l'image ici" : "Clique ou glisse une image"}
              </p>
              <p className="text-xs text-zinc-500">
                PNG, JPG, WebP (max {maxSizeKB}KB recommandé)
              </p>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="crop"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="relative rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center p-4">
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                onComplete={(c) => setCompletedCrop(c)}
                aspect={aspectRatio}
                circularCrop={circularCrop}
                className="max-h-[300px]"
              >
                <img
                  ref={imgRef}
                  alt="Image à rogner"
                  src={imgSrc}
                  onLoad={onImageLoad}
                  className="max-h-[300px] w-auto"
                />
              </ReactCrop>
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
              >
                <X className="w-4 h-4 mr-1" />
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={handleConfirm}
                disabled={!completedCrop}
                className="bg-kaika-lavender-500 hover:bg-kaika-lavender-600"
              >
                <Check className="w-4 h-4 mr-1" />
                Valider
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Composant simplifié pour afficher une preview avec option de suppression
interface ImagePreviewProps {
  src: string;
  onRemove: () => void;
  className?: string;
  shape?: "square" | "circle" | "book";
}

export function ImagePreview({ src, onRemove, className, shape = "square" }: ImagePreviewProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "relative group",
        shape === "circle" && "rounded-full",
        shape === "square" && "rounded-xl",
        shape === "book" && "rounded-xl aspect-[3/4]",
        className
      )}
    >
      <img
        src={src}
        alt="Preview"
        className={cn(
          "w-full h-full object-cover",
          shape === "circle" && "rounded-full",
          shape === "square" && "rounded-xl",
          shape === "book" && "rounded-xl"
        )}
      />
      <button
        onClick={onRemove}
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
      >
        <X className="w-3 h-3" />
      </button>
    </motion.div>
  );
}
