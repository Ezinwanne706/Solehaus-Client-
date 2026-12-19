import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0c0c0c",
        bone: "#faf9f7",
        paper: "#ffffff",
        sand: "#b9a584",
        gold: "#d4a94c",
        line: "#e6e2da",
        mute: "#6b675f",
      },
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "sans-serif"],
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jost)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
