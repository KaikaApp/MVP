import { Metadata } from "next";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez l'équipe Kaika pour toute question, suggestion ou demande de partenariat. Nous sommes là pour vous aider dans votre voyage d'écriture.",
  openGraph: {
    title: "Contactez Kaika",
    description: "Une question, une suggestion ? L'équipe Kaika est là pour vous aider.",
    type: "website",
  },
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <M3Root>{children}</M3Root>;
}
