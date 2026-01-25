import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions Légales",
  description: "Mentions légales de Kaika : informations sur l'éditeur, l'hébergement et la propriété intellectuelle de l'application d'écriture émotionnelle.",
  openGraph: {
    title: "Mentions Légales - Kaika",
    description: "Informations légales relatives à l'application Kaika.",
    type: "website",
  },
  alternates: {
    canonical: "/legal",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}















