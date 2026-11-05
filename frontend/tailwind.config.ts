import type { Config } from "tailwindcss";

/**
 * Tailwind CSS Configuration
 * ==========================
 * Colors are defined using CSS variables from globals.css
 * The single source of truth for color values is: lib/theme/colors.ts
 *
 * Semantic color naming:
 * - primary: Main brand color (Green #7FD858 - replaces black)
 * - background: Page backgrounds
 * - foreground: Text colors
 * - muted: Subtle backgrounds and text
 * - accent: Decorative elements
 * - destructive: Error states
 * - success: Success states
 */

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Background colors
        background: "rgb(var(--color-background) / <alpha-value>)",
        foreground: "rgb(var(--color-foreground) / <alpha-value>)",
        card: {
          DEFAULT: "rgb(var(--color-card) / <alpha-value>)",
          foreground: "rgb(var(--color-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--color-muted) / <alpha-value>)",
          foreground: "rgb(107 114 128 / <alpha-value>)",
        },

        // Primary brand color with variants
        primary: {
          DEFAULT: "rgb(var(--color-primary) / <alpha-value>)",
          hover: "rgb(var(--color-primary-hover) / <alpha-value>)",
          light: "rgb(var(--color-primary-light) / <alpha-value>)",
          dark: "rgb(var(--color-primary-dark) / <alpha-value>)",
          foreground: "rgb(255 255 255 / <alpha-value>)",
        },

        // Secondary and accent colors
        secondary: {
          DEFAULT: "rgb(var(--color-secondary) / <alpha-value>)",
          foreground: "rgb(255 255 255 / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--color-accent) / <alpha-value>)",
          foreground: "rgb(255 255 255 / <alpha-value>)",
        },

        // Status colors
        destructive: {
          DEFAULT: "rgb(var(--color-destructive) / <alpha-value>)",
          foreground: "rgb(255 255 255 / <alpha-value>)",
        },
        success: {
          DEFAULT: "rgb(var(--color-success) / <alpha-value>)",
          foreground: "rgb(255 255 255 / <alpha-value>)",
        },

        // Utility colors
        border: "rgb(var(--color-border) / <alpha-value>)",
        input: "rgb(var(--color-border) / <alpha-value>)",
        ring: "rgb(var(--color-primary) / <alpha-value>)",

        // Overlay color (for modals, backdrops - keeps black for visual accuracy)
        overlay: "rgb(var(--color-overlay) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;