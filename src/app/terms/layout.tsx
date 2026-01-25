import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation",
  description: "Conditions Générales d'Utilisation de Kaika. Règles d'utilisation de l'application d'écriture émotionnelle pour garantir une expérience agréable et sécurisée.",
  openGraph: {
    title: "CGU - Kaika",
    description: "Conditions d'utilisation de l'application Kaika.",
    type: "website",
  },
  alternates: {
    canonical: "/terms",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}















