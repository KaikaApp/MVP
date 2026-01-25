import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Entraide | Kaika",
  description: "Espace d'entraide et d'écoute bienveillante entre utilisateurs",
};

export default function SOSLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}




