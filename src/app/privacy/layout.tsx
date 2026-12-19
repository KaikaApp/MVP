import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/site";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

export const metadata: Metadata = pageMetadata({
  title: "Politique de confidentialité",
  description:
    "Quelles données Kaika collecte, pourquoi, où elles sont hébergées et comment les exporter ou les supprimer. Vos écrits ne servent jamais à la publicité.",
  path: "/privacy",
});

export default function PrivacyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <M3Root>{children}</M3Root>;
}
