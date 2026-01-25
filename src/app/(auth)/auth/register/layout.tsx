import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Créer un compte",
  description: "Créez votre compte Kaika gratuitement et commencez votre voyage d'écriture émotionnelle. Rejoignez une communauté d'écrivains qui explorent leur monde intérieur.",
  openGraph: {
    title: "Inscrivez-vous à Kaika",
    description: "Créez votre espace d'écriture personnel gratuit.",
    type: "website",
  },
  alternates: {
    canonical: "/auth/register",
  },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}















