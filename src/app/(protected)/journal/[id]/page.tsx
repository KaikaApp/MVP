import { redirect } from "next/navigation";

/** Les entrées du journal web ont été reprises dans `notes` avec le même identifiant. */
export default async function JournalEntryRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/notes/${encodeURIComponent(id)}`);
}
