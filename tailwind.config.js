/** @type {import('tailwindcss').Config} */
// Single source of truth for the Arupadai Yatra design system.
module.exports = {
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
          DEFAULT: "#073F36",
          light: "#16866A",
          dark: "#052820",
        },
        gold: {
          DEFAULT: "#C89B45",
          light: "#EBC16C",
        },
        saffron: "#E88B27",
        maroon: "#8F3037",
        background: "#FFF8EB",
        surface: "#FFFFFF",
        border: "#E5DFD1",
        foreground: "#222C29",
        muted: "#68746B",
        success: "#16866A",
        warning: "#94621B",
        danger: "#B3261E",
        info: "#2563EB",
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
