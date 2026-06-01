import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#101828",
        gold: "#C8A24E",
        background: "#F8F5F0",
        accent: "#C2412D",
        text: "#1F2937",
        secondary: "#EDE4D6",
      },
      boxShadow: {
        luxe: "0 26px 80px rgba(16, 24, 40, 0.16)",
        soft: "0 10px 30px rgba(16, 24, 40, 0.1)",
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["Segoe UI", "Arial", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        hero: "linear-gradient(120deg, rgba(16,24,40,0.95), rgba(16,24,40,0.72)), radial-gradient(circle at 20% 18%, rgba(200,162,78,0.3), transparent 34%), radial-gradient(circle at 80% 82%, rgba(194,65,45,0.24), transparent 36%)",
      },
    },
  },
  plugins: [],
};

export default config;
