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
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    screenshots: [
      {
        src: "/screenshot-mobile.png",
        sizes: "750x1334",
        type: "image/png",
        // @ts-expect-error - form_factor is valid but not in types
        form_factor: "narrow",
      },
      {
        src: "/screenshot-desktop.png",
        sizes: "1920x1080",
        type: "image/png",
        // @ts-expect-error - form_factor is valid but not in types
        form_factor: "wide",
      },
    ],
  };
}




