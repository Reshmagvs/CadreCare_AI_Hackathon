import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#FFFFFF",
        "background-soft": "#F8FAFC",
        "background-muted": "#F1F5F9",
        primary: "#0EA5E9",
        secondary: "#14B8A6",
        accent: "#7C3AED",
        success: "#22C55E",
        warning: "#F59E0B",
        critical: "#DC2626",
        border: "#E2E8F0",
        "border-light": "#F1F5F9",
        foreground: "#0F172A",
        muted: "#64748B",
        "muted-light": "#94A3B8",
      },
      fontFamily: {
        sans: ["Inter", "Geist", "Satoshi", "system-ui", "sans-serif"],
        display: ["Geist", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(148, 163, 184, 0.15)",
        glow: "0 0 20px rgba(14, 165, 233, 0.15)",
        card: "0 2px 12px rgba(148, 163, 184, 0.12)",
        "card-hover": "0 8px 30px rgba(148, 163, 184, 0.2)",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
