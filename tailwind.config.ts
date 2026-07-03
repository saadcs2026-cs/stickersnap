import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // StickerSnap palette — bubblegum + sticker-sheet cream, not the generic AI palette
        cream: "#FFF7EC",
        ink: "#241C15",
        bubblegum: "#FF5FA2",
        tangerine: "#FF8A3D",
        mint: "#38D9A9",
        grape: "#7C5CFC",
        goldenrod: "#FFC53D",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
      },
      boxShadow: {
        sticker: "0 6px 0 rgba(36,28,21,0.15)",
        "sticker-lg": "0 10px 0 rgba(36,28,21,0.15)",
      },
      rotate: {
        "-3": "-3deg",
        "-6": "-6deg",
        "2": "2deg",
        "4": "4deg",
      },
      keyframes: {
        peel: {
          "0%": { transform: "scale(0.4) rotate(-12deg)", opacity: "0" },
          "70%": { transform: "scale(1.05) rotate(3deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(-2deg)", opacity: "1" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(2deg)" },
        },
      },
      animation: {
        peel: "peel 0.5s cubic-bezier(.2,1.4,.4,1) forwards",
        wiggle: "wiggle 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
