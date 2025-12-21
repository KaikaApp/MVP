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
        // Palette Kaika Premium - Pastel Élégant
        kaika: {
          lavender: {
            50: "#faf8ff",
            100: "#f3efff",
            200: "#e9e2ff",
            300: "#d6c8ff",
            400: "#bca4ff",
            500: "#a17bff",
            600: "#8b5cf6",
            700: "#7c3aed",
            800: "#6d28d9",
            900: "#5b21b6",
          },
          peach: {
            50: "#fff7f5",
            100: "#fff0eb",
            200: "#ffe4db",
            300: "#ffcfc0",
            400: "#ffb09a",
            500: "#ff8a6b",
            600: "#f56a4d",
            700: "#e44d2e",
            800: "#c43d22",
            900: "#a3341e",
          },
          mint: {
            50: "#f0fdf9",
            100: "#ccfbee",
            200: "#9af5dd",
            300: "#5fe9c8",
            400: "#2dd4ae",
            500: "#14b897",
            600: "#0d947b",
            700: "#0f7664",
            800: "#115e51",
            900: "#134d44",
          },
          cream: {
            50: "#fefdfb",
            100: "#fdfaf5",
            200: "#faf5eb",
            300: "#f5eddd",
            400: "#ede0c8",
            500: "#e2cfad",
            600: "#d4b88a",
            700: "#c19d64",
            800: "#a8814a",
            900: "#8b693d",
          },
          slate: {
            50: "#f8fafc",
            100: "#f1f5f9",
            200: "#e2e8f0",
            300: "#cbd5e1",
            400: "#94a3b8",
            500: "#64748b",
            600: "#475569",
            700: "#334155",
            800: "#1e293b",
            900: "#0f172a",
          },
        },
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
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
        display: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        soft: "0 2px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02)",
        premium:
          "0 4px 25px -5px rgba(0, 0, 0, 0.06), 0 10px 10px -5px rgba(0, 0, 0, 0.02)",
        glow: "0 0 40px -10px rgba(161, 123, 255, 0.3)",
        "glow-peach": "0 0 40px -10px rgba(255, 138, 107, 0.3)",
        "glow-mint": "0 0 40px -10px rgba(45, 212, 174, 0.3)",
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "fade-in-up": "fadeInUp 0.5s ease-out",
        "fade-in-down": "fadeInDown 0.5s ease-out",
        "scale-in": "scaleIn 0.3s ease-out",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInDown: {
          "0%": { opacity: "0", transform: "translateY(-20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        kaika: {
          primary: "#a17bff", // kaika-lavender-500
          secondary: "#ff8a6b", // kaika-peach-500
          accent: "#2dd4ae", // kaika-mint-400
          neutral: "#64748b", // kaika-slate-500
          "base-100": "#ffffff",
          "base-200": "#f8fafc", // kaika-slate-50
          "base-300": "#f1f5f9", // kaika-slate-100
          info: "#a17bff",
          success: "#2dd4ae",
          warning: "#ff8a6b",
          error: "#e44d2e", // kaika-peach-700
        },
      },
    ],
    darkTheme: false,
    base: true,
    styled: true,
    utils: true,
    prefix: "",
    logs: true,
    themeRoot: ":root",
  },
};

export default config;
