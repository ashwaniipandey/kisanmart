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
        linen: "#FBF9F4",
        parchment: "#F3EFE6",
        sand: "#F5F1E8",
        "border-warm": "#E8E2D5",
        "divider-warm": "#ECE7DC",
        sage: {
          DEFAULT: "#4D7055",
          hover: "#3E5C46",
          active: "#334B39",
          tint: "#EAF1EC",
          forest: "#2D5A3A",
        },
        ochre: "#C08436",
        terracotta: "#B85343",
        charcoal: "#1C271E",
        olive: "#5C665D",
        "olive-muted": "#7D887E",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        organic:
          "0 4px 20px -2px rgba(28, 39, 30, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        "organic-hover":
          "0 18px 36px -8px rgba(77, 112, 85, 0.18), inset 0 1px 0 rgba(255, 255, 255, 1)",
        tactile:
          "0 4px 20px -2px rgba(28, 39, 30, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
        "tactile-hover":
          "0 18px 36px -8px rgba(77, 112, 85, 0.18), inset 0 1px 0 rgba(255, 255, 255, 1)",
      },
      keyframes: {
        smoothLanding: {
          from: { opacity: "0", transform: "translateY(18px) scale(0.99)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
      },
      animation: {
        landing: "smoothLanding 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards",
      },
      transitionTimingFunction: {
        decel: "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
