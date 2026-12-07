import { redirect } from "next/navigation";

/**
 * Ancienne adresse de création : redirige vers l'éditeur de notes en
 * conservant les paramètres (`?ritual=`, `?idea=`…). Le prompt d'Emma, lui,
 * passe par `sessionStorage` et survit à la redirection.
 */
export default async function JournalNewRedirect({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") params.set(key, value);
    else if (Array.isArray(value) && value[0]) params.set(key, value[0]);
  }
  const query = params.toString();
  redirect(`/notes/new${query ? `?${query}` : ""}`);
}
