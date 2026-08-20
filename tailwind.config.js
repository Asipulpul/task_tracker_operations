/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js}"],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#070a12",
          900: "#0b0f1a",
          800: "#121826",
          700: "#1a2233",
          600: "#232c40",
          500: "#334059",
        },
        ink: {
          100: "#e8ecf4",
          300: "#b7c0d4",
          500: "#8993a8",
          700: "#5c6579",
        },
        cyan: {
          400: "#4adede",
          500: "#2ec2c2",
        },
        violet: {
          400: "#8b7bff",
          500: "#7b61ff",
        },
        amber: {
          400: "#ffb454",
        },
        emerald: {
          400: "#2ed573",
        },
        rose: {
          400: "#ff5c7a",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(74,222,222,0.15), 0 0 24px -4px rgba(74,222,222,0.25)",
        "glow-violet": "0 0 0 1px rgba(139,123,255,0.15), 0 0 24px -4px rgba(139,123,255,0.25)",
        panel: "0 1px 0 0 rgba(255,255,255,0.04) inset, 0 20px 40px -20px rgba(0,0,0,0.6)",
      },
      backgroundImage: {
        grid: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
      animation: {
        scan: "scan 3s linear infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.45 },
        },
      },
    },
  },
  plugins: [],
};
