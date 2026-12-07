import { Suspense } from "react";
import { NoteEditor } from "@/components/notes/note-editor";

export default function NewNotePage() {
  return (
    <Suspense fallback={null}>
      <NoteEditor />
    </Suspense>
  );
}
