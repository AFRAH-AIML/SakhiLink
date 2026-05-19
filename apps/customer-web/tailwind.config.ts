import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // SakhiLink warm earthy palette
        beige: {
          DEFAULT: "#F5F0E8",
          light: "#FAF7F2",
          dark: "#E8E0D0",
        },
        terracotta: {
          DEFAULT: "#C17A5B",
          light: "#D4956E",
          dark: "#A05B3E",
        },
        maroon: {
          DEFAULT: "#6B2D2D",
          light: "#8B4040",
          dark: "#4A1A1A",
        },
        cream: "#FFF8F0",
        gold: {
          DEFAULT: "#D4A853",
          light: "#E8C478",
          dark: "#B8852D",
        },
        charcoal: "#3D2B1F",
        "warm-gray": "#8B7355",
        "leaf-green": "#4A6741",
        sky: "#5B7FA6",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-lora)", "Georgia", "serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        warm: "0 4px 24px rgba(97, 45, 45, 0.08)",
        "warm-lg": "0 8px 40px rgba(97, 45, 45, 0.12)",
        card: "0 2px 12px rgba(61, 43, 31, 0.06)",
      },
      backgroundImage: {
        "hero-pattern":
          "radial-gradient(ellipse at 30% 60%, rgba(193, 122, 91, 0.12) 0%, transparent 60%), radial-gradient(ellipse at 70% 20%, rgba(107, 45, 45, 0.08) 0%, transparent 50%)",
        "artisan-gradient":
          "linear-gradient(135deg, #FFF8F0 0%, #F5F0E8 50%, #EDE5D8 100%)",
      },
      animation: {
        "fade-up": "fadeUp 0.5s ease forwards",
        "fade-in": "fadeIn 0.3s ease forwards",
        shimmer: "shimmer 2s infinite linear",
        "pulse-warm": "pulseWarm 2s ease-in-out infinite",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseWarm: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
