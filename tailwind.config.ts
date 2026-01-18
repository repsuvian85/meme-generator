import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#ff6b6b",
        "primary-dark": "#ee5a6f",
        accent: "#ff8e53",
        "bg-dark": "#1e1e1e",
        "bg-darker": "#2d2d2d",
        "bg-panel": "#2d2d2d",
        "text-primary": "#ffffff",
        "text-secondary": "#b0b0b0",
        "text-muted": "#808080",
        "border-color": "#404040",
        "border-light": "#505050",
      },
    },
  },
  plugins: [],
};
export default config;
