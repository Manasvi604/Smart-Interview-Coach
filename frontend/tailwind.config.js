/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  darkMode: "class",
  theme: {
    extend: {
      /* ── Brand palette ── */
      colors: {
        brand: {
          50:  "#f0f4ff",
          100: "#dde6ff",
          200: "#c3d0ff",
          300: "#9eb0fd",
          400: "#7585f9",
          500: "#5561f3",   /* primary */
          600: "#4348e8",
          700: "#3836cc",
          800: "#2f2fa5",
          900: "#2b2d83",
          950: "#1a1b54",
        },
        surface: {
          0:   "#ffffff",
          50:  "#f8f9fc",
          100: "#f1f3f9",
          200: "#e5e8f2",
          300: "#cdd2e8",
          800: "#1e2235",
          850: "#171a2e",
          900: "#111427",
          950: "#0b0d1c",
        },
        accent: {
          emerald: "#00d9a6",
          amber:   "#f59e0b",
          rose:    "#f43f5e",
          sky:     "#38bdf8",
        },
      },

      /* ── Typography ── */
      fontFamily: {
        display: ["'Plus Jakarta Sans'", "sans-serif"],
        body:    ["'DM Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },

      /* ── Custom spacing / sizing ── */
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },

      /* ── Shadows ── */
      boxShadow: {
        "glow-brand": "0 0 40px 0 rgba(85,97,243,0.25)",
        "glow-emerald": "0 0 32px 0 rgba(0,217,166,0.20)",
        "card": "0 1px 3px rgba(0,0,0,0.06), 0 8px 24px rgba(0,0,0,0.08)",
        "card-hover": "0 4px 12px rgba(0,0,0,0.10), 0 16px 40px rgba(0,0,0,0.12)",
        "nav": "0 1px 0 rgba(0,0,0,0.06)",
      },

      /* ── Animation utilities ── */
      keyframes: {
        "fade-up": {
          "0%":   { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        pulse2: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.4" },
        },
      },
      animation: {
        "fade-up":    "fade-up 0.5s ease both",
        "fade-in":    "fade-in 0.4s ease both",
        "shimmer":    "shimmer 1.6s infinite",
        "pulse-slow": "pulse2 2.4s ease-in-out infinite",
      },

      /* ── Background patterns ── */
      backgroundImage: {
        "grid-light": "url(\"data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h32v1H0zM0 0v32h1V0z' fill='%23e5e8f2' fill-opacity='0.6'/%3E%3C/svg%3E\")",
        "grid-dark":  "url(\"data:image/svg+xml,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h32v1H0zM0 0v32h1V0z' fill='%23ffffff' fill-opacity='0.04'/%3E%3C/svg%3E\")",
        "hero-gradient": "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(85,97,243,0.18) 0%, transparent 70%)",
        "card-gradient": "linear-gradient(135deg, rgba(85,97,243,0.06) 0%, rgba(0,217,166,0.04) 100%)",
      },
    },
  },
  plugins: [],
};