import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/site";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Une question sur Kaika, une idée ou un problème ? Écrivez à l'équipe à contact@kaika.fr. Retrouvez aussi les réponses aux questions fréquentes.",
  path: "/contact",
  shareTitle: "Contacter Kaika",
});

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <M3Root>{children}</M3Root>;
}
