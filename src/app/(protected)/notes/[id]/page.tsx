import { NoteViewer } from "@/components/notes/note-viewer";

export default async function NotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <NoteViewer noteId={id} />;
}
