import { Metadata } from "next";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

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
  return <M3Root>{children}</M3Root>;
}
