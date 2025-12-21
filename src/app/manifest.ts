import { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kaika - Journal d'écriture émotionnelle",
    short_name: "Kaika",
    description: "L'application d'écriture émotionnelle qui vous aide à mieux vous comprendre et raconter votre histoire.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#a17bff",
    orientation: "portrait",
    categories: ["lifestyle", "productivity", "health"],
    lang: "fr",
    icons: [
      {
        src: "/icon-butterfly.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/icon-butterfly.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}












