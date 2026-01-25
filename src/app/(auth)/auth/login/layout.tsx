import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Connexion",
  description: "Connectez-vous à votre compte Kaika pour retrouver votre journal d'écriture émotionnelle et continuer votre voyage intérieur.",
  openGraph: {
    title: "Connexion - Kaika",
    description: "Accédez à votre espace d'écriture personnel.",
    type: "website",
  },
  alternates: {
    canonical: "/auth/login",
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}















