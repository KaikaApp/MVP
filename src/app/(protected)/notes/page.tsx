import { Suspense } from "react";
import { NotesList } from "@/components/notes/notes-list";

export default function NotesPage() {
  return (
    <Suspense fallback={null}>
      <NotesList />
    </Suspense>
  );
}
