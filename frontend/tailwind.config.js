module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        primary: ["var(--font-primary)", "var(--font-fallback)", "ui-serif", "Georgia", "serif"],
        secondary: ["var(--font-secondary)", "var(--font-fallback)", "ui-sans-serif", "system-ui", "sans-serif"],
        fallback: ["var(--font-fallback)", "ui-sans-serif", "system-ui", "sans-serif"],
        // Map Tailwind defaults to our tokens for convenience
        serif: ["var(--font-primary)", "var(--font-fallback)", "ui-serif", "Georgia", "serif"],
        sans: ["var(--font-secondary)", "var(--font-fallback)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        // Theme tokens are defined as CSS variables in `app/globals.css`
        primary: "var(--primary)",
        "primary-hover": "var(--primary-hover)",
        "primary-soft": "var(--primary-soft)",
        bg: "var(--bg)",
        surface: "var(--surface)",
        border: "var(--border)",
        text: "var(--text)",
        "text-muted": "var(--text-muted)",
        terracotta: "var(--accent-terracotta)",
        sage: "var(--accent-sage)",
      },
    },
  },
  plugins: [],
}
