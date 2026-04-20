import { KAIDEX_ANIMALS_SEED } from "./animals-data";

const NAME_TO_SLUG = new Map(
  KAIDEX_ANIMALS_SEED.map((a) => [a.name, a.slug])
);

/** Résout le slug à partir du nom (ex. retour RPC découverte). */
export function kaidexSlugFromAnimalName(name: string): string | undefined {
  return NAME_TO_SLUG.get(name);
}
