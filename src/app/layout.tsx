import type { Metadata, Viewport } from "next";
import "./globals.css";
import { OrganizationJsonLd, WebApplicationJsonLd, FAQJsonLd } from "@/components/seo/json-ld";
import { serifDisplay, outfit } from "@/lib/fonts";
import { NavigationLoadingWrapper } from "@/components/app/navigation-loading-wrapper";
import { Toaster } from "sonner";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.kaika.fr";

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
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kaika - Journal d'écriture émotionnelle",
    template: "%s | Kaika",
  },
  description: "Kaika est l'application d'écriture émotionnelle qui vous aide à mieux vous comprendre, raconter votre histoire et partager des moments qui comptent. Écrivez. Ressentez. Explorez votre monde intérieur.",
  keywords: [
    "journal intime",
    "écriture émotionnelle",
    "bien-être mental",
    "mindfulness",
    "journal de gratitude",
    "développement personnel",
    "suivi d'humeur",
    "écriture thérapeutique",
    "journal quotidien",
    "application journal",
    "écriture créative",
    "introspection",
  ],
  authors: [{ name: "Kaika", url: siteUrl }],
  creator: "Kaika",
  publisher: "Kaika",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: siteUrl,
    languages: {
      "fr-FR": siteUrl,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: siteUrl,
    siteName: "Kaika",
    title: "Kaika - Journal d'écriture émotionnelle",
    description: "L'application d'écriture émotionnelle qui vous aide à mieux vous comprendre, raconter votre histoire et partager des moments qui comptent.",
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Kaika - Écrire pour se révéler",
        type: "image/svg+xml",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kaika - Journal d'écriture émotionnelle",
    description: "Écrivez. Ressentez. Explorez votre monde intérieur avec Kaika.",
    images: ["/og-image.svg"],
    creator: "@kaika_app",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
        
        {/* Structured Data */}
        <OrganizationJsonLd />
        <WebApplicationJsonLd />
        <FAQJsonLd />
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
