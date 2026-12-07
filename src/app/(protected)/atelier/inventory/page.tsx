import { redirect } from "next/navigation";

/**
 * L'inventaire a disparu (le mobile n'en a pas : le gratuit est à tous, le
 * reste vient avec Kaika+). L'ancienne adresse mène à l'Atelier.
 */
export default function AtelierInventoryPage() {
  redirect("/atelier");
}
