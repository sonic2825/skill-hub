import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f5f1e8",
        ink: "#1c1b18",
        panel: "#fffaf0",
        accent: "#0f766e",
        accentSoft: "#d7f3ef",
        line: "#d5ccb9",
      },
      boxShadow: {
        card: "0 12px 30px rgba(28, 27, 24, 0.08)",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
