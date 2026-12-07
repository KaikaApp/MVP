import { Suspense } from "react";
import { NoteEditor } from "@/components/notes/note-editor";

export default async function EditNotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <Suspense fallback={null}>
      {/* `key` : changer de note remonte l'éditeur (état et brouillon propres). */}
      <NoteEditor key={id} noteId={id} />
    </Suspense>
  );
}
