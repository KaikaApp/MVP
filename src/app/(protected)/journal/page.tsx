import { redirect } from "next/navigation";

/** L'ancien journal web vit désormais dans « Mes notes » (même identifiants). */
export default function JournalIndexRedirect() {
  redirect("/notes");
}
