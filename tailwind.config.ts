import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f4f8f5",
          100: "#e3efe6",
          200: "#c7dfd0",
          300: "#9dc6ae",
          400: "#6ca686",
          500: "#478866",
          600: "#356d50",
          700: "#2b5741",
          800: "#254636",
          900: "#1f3a2d",
          950: "#102018",
        },
        sand: {
          50: "#fcfbf8",
          100: "#f7f4ed",
          200: "#eee7d8",
        }
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(16, 32, 24, 0.06), 0 2px 6px -1px rgba(16, 32, 24, 0.04)",
        elevated: "0 16px 40px -8px rgba(16, 32, 24, 0.12), 0 4px 12px -2px rgba(16, 32, 24, 0.05)",
      }
    },
  },
  plugins: [],
};
export default config;
