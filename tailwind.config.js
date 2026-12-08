/** @type {import('tailwindcss').Config} */
// Single source of truth for the Arupadai Yatra design system.
const palette = require("./src/theme/palette.json");

module.exports = {
  darkMode: "class",
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: palette.primary,
          light: palette.primaryLight,
          dark: palette.primaryDark,
        },
        gold: {
          DEFAULT: palette.gold,
          light: palette.goldLight,
        },
        saffron: palette.saffron,
        maroon: palette.maroon,
        background: palette.background,
        surface: palette.surface,
        border: palette.border,
        foreground: palette.foreground,
        muted: palette.muted,
        success: palette.success,
        warning: palette.warning,
        danger: palette.danger,
        info: palette.info,
      },
      fontFamily: {
        "inter-regular": ["Inter_400Regular"],
        "inter-medium": ["Inter_500Medium"],
        "inter-semibold": ["Inter_600SemiBold"],
        "inter-bold": ["Inter_700Bold"],
        "tamil-regular": ["NotoSansTamil_400Regular"],
        "tamil-bold": ["NotoSansTamil_700Bold"],
      },
      borderRadius: {
        card: "16px",
        button: "12px",
        input: "12px",
      },
      fontSize: {
        caption: "12px",
        small: "14px",
        body: "16px",
        subtitle: "18px",
        title: "22px",
        heading: "28px",
        amount: "32px",
        display: "40px",
      },
      minHeight: {
        control: "48px",
        "button-sm": "48px",
        "button-md": "52px",
        "button-lg": "60px",
        textarea: "100px",
        feedback: "120px",
      },
    },
  },
  plugins: [],
};
