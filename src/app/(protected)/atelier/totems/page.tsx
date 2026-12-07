import { redirect } from "next/navigation";

/**
 * Le totem n'est plus un objet de l'Atelier : il se déduit de l'animalerie
 * (créature éclose la plus proche de vos humeurs), affichée dans le Kaidex.
 */
export default function AtelierTotemsPage() {
  redirect("/kaidex");
}
