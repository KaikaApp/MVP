"use client";

/**
 * Avatars : même convention que le mobile (profile_page.dart, kaika_avatar.dart).
 *
 * - Fichier privé dans le bucket `avatars`, sous `{uid}/avatar_{ms}.{ext}`.
 * - La valeur enregistrée (`profiles.avatar_url`, métadonnées auth) est un
 *   identifiant `avatars:{chemin}`, jamais une URL publique.
 * - L'affichage passe par une URL signée d'une heure, mise en cache.
 *
 * Les anciennes valeurs restent lisibles : URL http(s) (Google, ancienne web
 * app), data URL, ou chemin brut `uid/fichier.jpg`.
 */
import { useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

const BUCKET = "avatars";
const PREFIX = "avatars:";
const TTL_SECONDS = 3600;

const signedCache = new Map<string, { url: string; expiresAt: number }>();

/** Chemin Storage d'une valeur d'avatar, ou `null` si c'est une URL directe. */
export function avatarStoragePath(value: string | null | undefined): string | null {
  const raw = value?.trim();
  if (!raw) return null;
  if (raw.startsWith(PREFIX)) {
    const path = raw.slice(PREFIX.length).trim();
    return path || null;
  }
  // Compatibilité mobile : chemin brut « user-id/avatar_x.jpg ».
  if (!raw.includes("://") && !raw.startsWith("data:") && raw.includes("/")) return raw;
  return null;
}

/** URL affichable d'une valeur d'avatar (signée si le fichier est privé). */
export async function resolveAvatarUrl(
  supabase: SupabaseClient,
  value: string | null | undefined
): Promise<string | null> {
  const raw = value?.trim();
  if (!raw) return null;
  const path = avatarStoragePath(raw);
  if (!path) return raw;

  const cached = signedCache.get(path);
  if (cached && cached.expiresAt > Date.now()) return cached.url;
  const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, TTL_SECONDS);
  if (error || !data?.signedUrl) return null;
  signedCache.set(path, { url: data.signedUrl, expiresAt: Date.now() + (TTL_SECONDS - 30) * 1000 });
  return data.signedUrl;
}

/** Hook : URL affichable, `null` tant qu'elle n'est pas résolue (ou introuvable). */
export function useAvatarUrl(value: string | null | undefined): string | null {
  const [resolved, setResolved] = useState<{ key: string; url: string | null } | null>(null);
  const key = value?.trim() ?? "";

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    resolveAvatarUrl(createClient(), key)
      .then((url) => {
        if (!cancelled) setResolved({ key, url });
      })
      .catch(() => {
        if (!cancelled) setResolved({ key, url: null });
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  if (!key) return null;
  // Une URL directe s'affiche sans attendre.
  if (!avatarStoragePath(key)) return key;
  return resolved?.key === key ? resolved.url : null;
}

function extensionOf(file: File): string {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName && /^[a-z0-9]{2,5}$/.test(fromName)) return fromName === "jpeg" ? "jpg" : fromName;
  const fromType = file.type.split("/")[1]?.toLowerCase();
  return fromType === "jpeg" ? "jpg" : fromType || "jpg";
}

/**
 * Envoie un nouvel avatar et renvoie la valeur à enregistrer (`avatars:…`).
 * L'ancien fichier, s'il était dans le bucket, est supprimé au mieux.
 */
export async function uploadAvatar(
  supabase: SupabaseClient,
  userId: string,
  file: File,
  previousValue: string | null | undefined
): Promise<string> {
  const path = `${userId}/avatar_${Date.now()}.${extensionOf(file)}`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, file, { upsert: false, contentType: file.type || undefined, cacheControl: "3600" });
  if (error) throw error;

  const previousPath = avatarStoragePath(previousValue);
  // On ne supprime que ce qui appartient à l'utilisateur (dossier `{uid}/`).
  if (previousPath && previousPath !== path && previousPath.startsWith(`${userId}/`)) {
    try {
      await supabase.storage.from(BUCKET).remove([previousPath]);
    } catch {
      /* nettoyage best-effort, comme sur le mobile */
    }
    signedCache.delete(previousPath);
  }
  return `${PREFIX}${path}`;
}
