import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
      },
      colors: {
        cobalt: "#2453FF",
        "cobalt-soft": "#EAEFFF",
        ink: "#111111",
        muted: "#6B6B6B",
        surface: "#FFFFFF",
        canvas: "#F5F5F5",
        line: "#E5E5E5",
      },
    },
  },
  plugins: [],
};

export default config;
