export const oppositeTheme = (theme: "light" | "dark"): "light" | "dark" =>
  theme === "dark" ? "light" : "dark";

export const themeFromClassName = (className: string): "light" | "dark" =>
  className.split(/\s+/).includes("dark") ? "dark" : "light";

