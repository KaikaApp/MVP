import { Metadata } from "next";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

export const metadata: Metadata = {
  title: "Politique de Confidentialité",
  description: "Découvrez comment Kaika protège vos données personnelles. Vos pensées les plus intimes méritent la plus grande protection. Vos données vous appartiennent, toujours.",
  openGraph: {
    title: "Politique de Confidentialité - Kaika",
    description: "Comment Kaika protège vos données personnelles et votre vie privée.",
    type: "website",
  },
  alternates: {
    canonical: "/privacy",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <M3Root>{children}</M3Root>;
}
