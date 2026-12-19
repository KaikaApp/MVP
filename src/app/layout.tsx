import type { Metadata, Viewport } from "next";
import "./globals.css";
import { OG_IMAGE, SITE_INDEXABLE, SITE_NAME, SITE_URL } from "@/lib/seo/site";
import { serifDisplay, outfit } from "@/lib/fonts";
import { NavigationLoadingWrapper } from "@/components/app/navigation-loading-wrapper";
import { Toaster } from "sonner";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1a2e" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Kaika : journal intime et écriture émotionnelle",
    template: "%s | Kaika",
  },
  description:
    "Kaika est un journal intime en ligne pour écrire ce que vous ressentez, ranger vos notes et raconter votre histoire. Gratuit, sans publicité.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  // Pas d'adresse canonique ici : chaque page publique donne la sienne
  // (sinon toutes les pages sans canonique pointeraient vers l'accueil).
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: SITE_NAME,
    title: "Kaika : journal intime et écriture émotionnelle",
    description:
      "Un journal intime en ligne pour écrire ce que vous ressentez, ranger vos notes et raconter votre histoire.",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kaika : journal intime et écriture émotionnelle",
    description:
      "Un journal intime en ligne pour écrire ce que vous ressentez, ranger vos notes et raconter votre histoire.",
    images: [OG_IMAGE.url],
  },
  // Seule la production est indexée : v1.kaika.fr (préprod) ne doit pas
  // apparaître dans Google en doublon de www.kaika.fr.
  robots: SITE_INDEXABLE
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-video-preview": -1,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      }
    : { index: false, follow: false },
  icons: {
    icon: [
      { url: "/icon-butterfly.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: [{ url: "/favicon.ico", sizes: "16x16 32x32 48x48" }],
    // iOS ne lit pas le SVG : PNG carré, arrondi par le système.
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/manifest.json",
  category: "lifestyle",
  classification: "Journal & Bien-être",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${serifDisplay.variable} ${outfit.variable}`}>
      <head>
        {/* Resource Hints pour améliorer les performances */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://fonts.googleapis.com" />
        <link rel="dns-prefetch" href="https://fonts.gstatic.com" />
      </head>
      <body className={`${outfit.className} antialiased`}>
        <NavigationLoadingWrapper />
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: "var(--font-outfit)",
            },
          }}
          richColors
        />
      </body>
    </html>
  );
}
