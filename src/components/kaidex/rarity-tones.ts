/**
 * Tons Material 3 des raretés du Kaidex (présentation uniquement).
 * Les raretés restent des données (`AnimalRarity`) ; seule leur mise en
 * couleur passe par les rôles M3 pour suivre le thème clair / sombre.
 */
import type { ShapeName } from "@/components/landing/m3/shapes";

export type RarityKey = "common" | "rare" | "epic" | "legendary";

export const RARITY_TONES: Record<
  RarityKey,
  { container: string; on: string; solid: string; ring: string; shape: ShapeName }
> = {
  common: {
    container: "bg-m3-success-container",
    on: "text-m3-on-success-container",
    solid: "bg-m3-success text-m3-on-success",
    ring: "ring-m3-success",
    shape: "circle",
  },
  rare: {
    container: "bg-m3-primary-container",
    on: "text-m3-on-primary-container",
    solid: "bg-m3-primary text-m3-on-primary",
    ring: "ring-m3-primary",
    shape: "cookie6",
  },
  epic: {
    container: "bg-m3-secondary-container",
    on: "text-m3-on-secondary-container",
    solid: "bg-m3-secondary text-m3-on-secondary",
    ring: "ring-m3-secondary",
    shape: "clover4",
  },
  legendary: {
    container: "bg-m3-tertiary-container",
    on: "text-m3-on-tertiary-container",
    solid: "bg-m3-tertiary text-m3-on-tertiary",
    ring: "ring-m3-tertiary",
    shape: "cookie9",
  },
};
