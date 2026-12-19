import type { Metadata } from "next";
import "@/components/landing/m3/tokens.css";
import { LandingPage } from "@/components/landing/LandingPage";
import { M3Root } from "@/components/landing/m3/M3Root";
import { HomeJsonLd } from "@/components/seo/json-ld";
import { pageMetadata } from "@/lib/seo/site";

const HOME_TITLE = "Kaika : journal intime et écriture émotionnelle";

export const metadata: Metadata = {
  ...pageMetadata({
    title: HOME_TITLE,
    description:
      "Kaika est un journal intime en ligne pour écrire ce que vous ressentez, ranger vos notes et raconter votre histoire. Gratuit, sans publicité.",
    path: "/",
    shareTitle: HOME_TITLE,
  }),
  // Sans « | Kaika » à la fin : le nom est déjà en tête.
  title: { absolute: HOME_TITLE },
};

export default function Page() {
  return (
    <M3Root>
      <HomeJsonLd />
      <LandingPage />
    </M3Root>
  );
}
