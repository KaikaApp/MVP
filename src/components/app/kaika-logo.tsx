"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

type KaikaLogoProps = {
  /** Pixel size (width & height). */
  size?: number;
  className?: string;
  alt?: string;
  priority?: boolean;
};

/**
 * Logo Kaika (papillon) – source unique: `/public/icon-butterfly.svg`.
 * À utiliser partout où l'identité visuelle Kaika est affichée.
 */
export function KaikaLogo({
  size = 40,
  className,
  alt = "Kaika",
  priority = false,
}: KaikaLogoProps) {
  return (
    <Image
      src="/icon-butterfly.svg"
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      className={cn("select-none", className)}
    />
  );
}


