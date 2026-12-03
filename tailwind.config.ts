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
        saffron: {
          50: "#fff8eb",
          100: "#ffebc6",
          200: "#ffd588",
          300: "#ffb94a",
          400: "#ff9e20",
          500: "#f97b07",
          600: "#dd5802",
          700: "#b73a06",
          800: "#942d0c",
          900: "#7a260d",
        },
      },
    },
  },
  plugins: [],
};
export default config;

