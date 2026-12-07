import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // === PALETTE KAIKA FÉMININE ===
        
        // Rose Poudré - Couleur Principale
        rose: {
          50: "#fff5f6",
          100: "#ffebee",
          200: "#fdd5dc",
          300: "#fbb6c4",
          400: "#f78da1",
          500: "#f0607a",
          600: "#db3d5c",
        },
        
        // Vieux Rose - Principal
        dusty: {
          light: "#c9a3ab",
          DEFAULT: "#b38b94",
          dark: "#8f6d75",
        },
        
        // Lilas Doux
        lilas: {
          50: "#fbf8ff",
          100: "#f5edff",
          200: "#ecdeff",
          300: "#d8c4f5",
          400: "#bfa3e6",
          500: "#a584d6",
        },
        
        // Crème & Beige
        cream: {
          50: "#fefdfb",
          100: "#fcfaf6",
          200: "#f7f2ea",
          300: "#efe7da",
        },
        
        // Nude & Pêche
        peach: {
          100: "#fff5f0",
          200: "#ffe8db",
          300: "#ffd4c0",
          400: "#ffba9e",
        },
        
        // Lavande
        lavender: {
          100: "#f8f5ff",
          200: "#f0eafc",
          300: "#ddd0f5",
          400: "#c4b1e8",
        },
        
        // Doré Doux
        gold: {
          200: "#f5e4c3",
          300: "#e8cf9a",
          400: "#d4b06c",
          500: "#bf9640",
        },
        
        // Prune Léger
        plum: {
          300: "#d4a3be",
          400: "#b87a9e",
          500: "#94547a",
        },
        
        // Corail Subtil
        coral: {
          200: "#ffe0d5",
          300: "#ffbfa8",
          400: "#ff9576",
        },
        
        // Textes Brun Doux
        text: {
          primary: "#3d3028",
          secondary: "#5c4d42",
          muted: "#8a7a6d",
          light: "#b3a598",
        },
        
        // === KAIKA DESIGN SYSTEM COLORS ===
        "kaika-slate": {
          50: "#f8f9fa",
          100: "#f1f3f5",
          200: "#e9ecef",
          300: "#dee2e6",
          400: "#adb5bd",
          500: "#868e96",
          600: "#495057",
          700: "#343a40",
          800: "#212529",
          900: "#0d1117",
        },
        "kaika-lavender": {
          50: "#faf8ff",
          100: "#f3efff",
          200: "#e9e0ff",
          300: "#d8c9fc",
          400: "#bfa3e6",
          500: "#a67dd8",
          600: "#8b5fc9",
          700: "#7048a8",
        },
        "kaika-peach": {
          50: "#fff8f5",
          100: "#fff0e8",
          200: "#ffe4d4",
          300: "#ffd4ba",
          400: "#ffba9e",
          500: "#ff9a74",
          600: "#f07c50",
          700: "#d15f38",
        },
        "kaika-mint": {
          50: "#f0fdf8",
          100: "#dcfced",
          200: "#bbf7dc",
          300: "#86efbe",
          400: "#4ade9a",
          500: "#22c57a",
          600: "#16a362",
          700: "#148050",
        },
        
        // === MATERIAL 3 EXPRESSIVE (landing) ===
        // Rôles définis dans src/components/landing/m3/tokens.css, scopés sous `.m3`.
        m3: Object.fromEntries(
          [
            "primary", "on-primary", "primary-container", "on-primary-container",
            "secondary", "on-secondary", "secondary-container", "on-secondary-container",
            "tertiary", "on-tertiary", "tertiary-container", "on-tertiary-container",
            "success", "on-success", "success-container", "on-success-container",
            "error", "on-error", "error-container", "on-error-container",
            "surface", "surface-dim", "surface-bright",
            "surface-container-lowest", "surface-container-low", "surface-container",
            "surface-container-high", "surface-container-highest",
            "on-surface", "on-surface-variant", "outline", "outline-variant",
            "inverse-surface", "inverse-on-surface", "inverse-primary",
            "night", "on-night", "night-variant",
          ].map((role) => [role, `rgb(var(--m3-${role}) / <alpha-value>)`])
        ),

        // Tokens Design System
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        serif: ["var(--font-serif-display)", "Georgia", "serif"],
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
        display: ["var(--font-serif-display)", "Georgia", "serif"],
        body: ["var(--font-outfit)", "system-ui", "sans-serif"],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "Courier New",
          "monospace",
        ],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1.25rem",
        "2xl": "1.75rem",
        "3xl": "2.5rem",
        "4xl": "3rem",
        // Échelle de coins M3 Expressive (landing)
        "m3-xs": "4px",
        "m3-s": "8px",
        "m3-m": "12px",
        "m3-l": "16px",
        "m3-li": "20px",
        "m3-xl": "28px",
        "m3-xli": "32px",
        "m3-xxl": "48px",
      },
      boxShadow: {
        soft: "0 2px 20px -4px rgba(180, 140, 150, 0.12), 0 4px 12px -4px rgba(180, 140, 150, 0.08)",
        rose: "0 4px 30px -8px rgba(200, 130, 145, 0.25), 0 8px 20px -12px rgba(200, 130, 145, 0.15)",
        premium: "0 8px 40px -12px rgba(180, 140, 150, 0.2), 0 16px 32px -16px rgba(150, 120, 160, 0.12)",
        "glow-rose": "0 0 50px -15px rgba(200, 130, 145, 0.35)",
        "glow-gold": "0 0 50px -15px rgba(200, 160, 100, 0.3)",
        "glow-lilas": "0 0 50px -15px rgba(170, 140, 200, 0.35)",
        card: "0 4px 24px -8px rgba(180, 140, 150, 0.1), 0 8px 16px -8px rgba(180, 140, 150, 0.05)",
        "card-hover": "0 12px 40px -12px rgba(180, 140, 150, 0.15), 0 16px 24px -12px rgba(180, 140, 150, 0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out",
        "fade-in-up": "fadeInUp 0.6s ease-out",
        "fade-in-down": "fadeInDown 0.6s ease-out",
        "scale-in": "scaleIn 0.4s ease-out",
        float: "float 8s ease-in-out infinite",
        "float-slow": "float 12s ease-in-out infinite",
        shimmer: "shimmer 2.5s ease-in-out infinite",
        "pulse-soft": "pulseSoft 3s ease-in-out infinite",
        "glow": "glow 3s ease-in-out infinite",
        "gradient-shift": "gradientShift 8s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInDown: {
          "0%": { opacity: "0", transform: "translateY(-24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.92)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        glow: {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.7", transform: "scale(1.05)" },
        },
        gradientShift: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "gradient-feminine": "linear-gradient(135deg, #fff5f6 0%, #f8f5ff 50%, #fff5f0 100%)",
        "gradient-hero": "linear-gradient(160deg, #fef0f2 0%, #fefdfb 25%, #f8f5ff 50%, #fef2f4 75%, #fefdfb 100%)",
      },
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "30": "7.5rem",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        kaika: {
          primary: "#b38b94", // dusty rose
          secondary: "#bfa3e6", // lilas-400
          accent: "#d4b06c", // gold-400
          neutral: "#5c4d42", // text-secondary
          "base-100": "#ffffff",
          "base-200": "#fefdfb", // cream-50
          "base-300": "#fcfaf6", // cream-100
          info: "#bfa3e6", // lilas-400
          success: "#88c9a0", // vert doux
          warning: "#e8cf9a", // gold-300
          error: "#db3d5c", // rose-600
        },
      },
    ],
    darkTheme: false,
    base: true,
    styled: true,
    utils: true,
    prefix: "",
    logs: false,
    themeRoot: ":root",
  },
};

export default config;
