import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/site";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

export const metadata: Metadata = pageMetadata({
  title: "Conditions générales d'utilisation",
  description:
    "Les règles d'utilisation de Kaika : création de compte, contenus, propriété intellectuelle, gratuité du service et résiliation.",
  path: "/terms",
});

export default function TermsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <M3Root>{children}</M3Root>;
}
