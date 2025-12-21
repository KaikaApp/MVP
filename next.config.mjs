/** @type {import('next').NextConfig} */
const nextConfig = {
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
    optimizePackageImports: ['lucide-react', 'framer-motion', '@radix-ui/react-dialog', '@radix-ui/react-icons', '@radix-ui/react-select', '@radix-ui/react-label', '@radix-ui/react-slot'],
    // Optimise le rendu serveur
    optimizeCss: true,
    // Améliore le cache des pages
    staleTimes: {
      dynamic: 30,
      static: 180,
    },
  },
  
  // Headers de sécurité et cache
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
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
        ],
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
