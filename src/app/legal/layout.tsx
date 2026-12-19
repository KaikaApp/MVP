import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo/site";
import "@/components/landing/m3/tokens.css";
import { M3Root } from "@/components/landing/m3/M3Root";

export const metadata: Metadata = pageMetadata({
  title: "Mentions légales",
  description:
    "Mentions légales du site kaika.fr : éditeur, hébergement et propriété intellectuelle.",
  path: "/legal",
});

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <M3Root>{children}</M3Root>;
}
