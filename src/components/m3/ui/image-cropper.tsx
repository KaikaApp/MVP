"use client";

/** Recadreur d'image Material 3, même API que `@/components/ui/image-cropper`. */

import { useState, useRef, useCallback } from "react";
import ReactCrop, { type Crop, type PixelCrop, centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, Check, Image as ImageIcon, Trash2 } from "lucide-react";
import { Button } from "./button";
import { spatialFast } from "@/components/landing/m3/motion";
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
        <h3 className="type-title-s text-m3-on-surface">
          {title}
        </h3>
        {imgSrc && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="text-m3-error"
          >
            <Trash2 aria-hidden="true" />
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
              "state-layer cursor-pointer border-2 border-dashed p-8 text-center transition-[border-radius,border-color,background-color] duration-300",
              isDragging
                ? "rounded-[28px] border-m3-primary bg-m3-primary-container/60"
                : "rounded-[20px] border-m3-outline-variant hover:border-m3-outline"
            )}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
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
              animate={{ y: isDragging ? -5 : 0, scale: isDragging ? 1.04 : 1 }}
              transition={spatialFast}
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-[16px] bg-m3-secondary-container text-m3-on-secondary-container">
                <Upload className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="mb-1 type-title-s text-m3-on-surface">
                {isDragging ? "Dépose l'image ici" : "Clique ou glisse une image"}
              </p>
              <p className="type-body-s text-m3-on-surface-variant">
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
            <div className="relative flex items-center justify-center overflow-hidden rounded-[20px] bg-m3-surface-container-highest p-4">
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

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
              >
                <X aria-hidden="true" />
                Annuler
              </Button>
              <Button
                size="sm"
                onClick={handleConfirm}
                disabled={!completedCrop}
              >
                <Check aria-hidden="true" />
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
        shape === "square" && "rounded-[16px]",
        shape === "book" && "rounded-[16px] aspect-[3/4]",
        className
      )}
    >
      <img
        src={src}
        alt="Aperçu"
        className={cn(
          "w-full h-full object-cover",
          shape === "circle" && "rounded-full",
          shape === "square" && "rounded-[16px]",
          shape === "book" && "rounded-[16px]"
        )}
      />
      <button
        type="button"
        onClick={onRemove}
        aria-label="Retirer l'image"
        className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-m3-error text-m3-on-error elev-2 transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </motion.div>
  );
}
