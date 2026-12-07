const isProd = process.env.NODE_ENV === "production";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // IMPORTANT (DEV): éviter de mettre en cache agressivement les chunks Next,
  // sinon le navigateur garde des bundles périmés et provoque des erreurs runtime
  // du type "Invalid or unexpected token" / "Cannot read properties of undefined (reading 'call')".
  // On ne garde les headers de cache long que pour la production.

  // Mode standalone pour un déploiement optimisé sur serveur
  output: 'standalone',
  
  // Optimisations pour la production
  poweredByHeader: false,
  
  // Compression activée
  compress: true,
  
  // Configuration des images (ajuster selon votre domaine Hostinger)
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
    // Désactiver l'optimisation d'images si Hostinger ne la supporte pas
    unoptimized: process.env.NODE_ENV === 'production' && process.env.DISABLE_IMAGE_OPTIMIZATION === 'true',
    // Optimisations d'images
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 jours
  },
  
  // Optimisations expérimentales
  experimental: {
    // Optimise les imports de packages (remplace modularizeImports déprécié)
    // ⚠️ On le désactive en DEV car combiné à HMR/webpack il peut provoquer des erreurs de chunk/hydratation.
    ...(isProd
      ? {
          optimizePackageImports: [
            'lucide-react',
            'framer-motion',
            '@radix-ui/react-dialog',
            '@radix-ui/react-icons',
            '@radix-ui/react-select',
            '@radix-ui/react-label',
            '@radix-ui/react-slot',
          ],
        }
      : {}),
    // ⚠️ Ces flags sont connus pour être sensibles en DEV (HMR + Webpack),
    // et peuvent produire des chunks incohérents → erreurs runtime "reading 'call'".
    // On les réserve donc à la production.
    ...(isProd
      ? {
          // Optimise le rendu serveur
          optimizeCss: true,
          // Améliore le cache des pages
          staleTimes: {
            dynamic: 30,
            static: 180,
          },
        }
      : {}),
  },

  // En DEV, éviter le cache filesystem de Webpack (source fréquente de chunks périmés).
  webpack: (config, { dev }) => {
    if (dev) {
      config.cache = { type: "memory" };
    }
    return config;
  },
  
  // Headers de sécurité et cache
  async headers() {
    const securityHeaders = [
      {
        key: 'X-Frame-Options',
        value: 'DENY',
      },
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'Referrer-Policy',
        value: 'origin-when-cross-origin',
      },
      {
        key: 'X-DNS-Prefetch-Control',
        value: 'on',
      },
    ];

    // Fichier d'association iOS (liens universels) : servi tel quel, sans
    // extension, mais en JSON. Le fichier n'existe pas encore (Team ID
    // Apple manquant) ; l'en-tête est prêt pour le jour où il sera ajouté
    // dans public/.well-known/. Le middleware ne le voit pas (matcher).
    const wellKnown = {
      source: '/.well-known/apple-app-site-association',
      headers: [{ key: 'Content-Type', value: 'application/json' }],
    };

    // En dev, on force le no-store sur les chunks Next pour éviter les erreurs de cache.
    if (!isProd) {
      return [
        {
          source: '/:path*',
          headers: securityHeaders,
        },
        wellKnown,
        {
          source: '/_next/static/:path*',
          headers: [
            {
              key: 'Cache-Control',
              value: 'no-store, must-revalidate',
            },
          ],
        },
      ];
    }

    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      wellKnown,
      // Pistes d'ambiance et portraits du Kaidex (fichiers versionnés avec l'app)
      {
        source: '/sounds/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      {
        source: '/kaidex/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }],
      },
      // Cache pour les assets statiques
      {
        source: '/fonts/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      // Cache pour les images
      {
        source: '/icon.svg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      {
        source: '/og-image.svg',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
      // Cache pour les assets JSON
      {
        source: '/manifest.json',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=604800',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
