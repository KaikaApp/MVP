import { redirect } from "next/navigation";

export default async function JournalEditRedirect({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/notes/${encodeURIComponent(id)}/edit`);
}
