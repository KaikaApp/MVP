import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import nextPlugin from "@next/eslint-plugin-next";

export default [
  {
    ignores: [
      "**/node_modules/**",
      "**/.next/**",
      "**/out/**",
      "**/dist/**",
      "**/build/**",
      "**/coverage/**",
    ],
  },

  // Base: TS/JS + React + Next (flat config, sans conversion compat)
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
      "@next/next": nextPlugin,
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      // Presets flat React / Hooks
      ...(reactPlugin.configs.flat.recommended.rules ?? {}),
      ...(reactPlugin.configs.flat["jsx-runtime"]?.rules ?? {}),
      ...(reactHooksPlugin.configs.flat.recommended.rules ?? {}),

      // Preset Next (règles “core-web-vitals”)
      ...(nextPlugin.configs["core-web-vitals"]?.rules ?? {}),

      // Ajustements Kaika
      "react/no-unescaped-entities": "off",
      // Trop strict pour le code existant (et pas un anti-pattern systématique).
      "react-hooks/set-state-in-effect": "off",
    },
  },

  // TypeScript (parser + règles spécifiques)
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      // On laisse TypeScript gérer les non-définitions
      "no-undef": "off",
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
];


