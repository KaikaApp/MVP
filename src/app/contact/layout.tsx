import { Metadata } from "next";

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
  return children;
}















