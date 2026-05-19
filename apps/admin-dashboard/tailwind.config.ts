import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        beige: { DEFAULT: "#F5F0E8", light: "#FAF7F2", dark: "#E8E0D0" },
        terracotta: { DEFAULT: "#C17A5B", light: "#D4956E", dark: "#A05B3E" },
        maroon: { DEFAULT: "#6B2D2D", light: "#8B4040", dark: "#4A1A1A" },
        cream: "#FFF8F0",
        gold: { DEFAULT: "#D4A853", light: "#E8C478", dark: "#B8852D" },
        charcoal: "#3D2B1F",
        "warm-gray": "#8B7355",
        "leaf-green": "#4A6741",
        sky: "#5B7FA6",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["Lora", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
