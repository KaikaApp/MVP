/**
 * Génère un slug URL-safe à partir d'un texte
 * Ex: "Mon Premier Classeur" → "mon-premier-classeur"
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD") // Décompose les accents
    .replace(/[\u0300-\u036f]/g, "") // Supprime les accents
    .replace(/[^a-z0-9\s-]/g, "") // Supprime les caractères spéciaux
    .trim()
    .replace(/\s+/g, "-") // Remplace les espaces par des tirets
    .replace(/-+/g, "-") // Supprime les tirets multiples
    .slice(0, 50); // Limite à 50 caractères
}

/**
 * Génère un slug unique en ajoutant un suffixe aléatoire
 * Ex: "mon-classeur" → "mon-classeur-a7x3"
 */
export function generateUniqueSlug(text: string): string {
  const baseSlug = generateSlug(text);
  const suffix = Math.random().toString(36).substring(2, 6); // 4 caractères aléatoires
  return `${baseSlug}-${suffix}`;
}

/**
 * Vérifie si un slug est valide
 */
export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
}




