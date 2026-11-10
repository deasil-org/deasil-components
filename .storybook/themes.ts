import analyticstrend from "../themes/analyticstrend.css?inline";
import analyticstrendFonts from "../themes/analyticstrend-fonts.css?inline";
import joy from "../themes/joy.css?inline";
import joyFonts from "../themes/joy-fonts.css?inline";
import tailwind from "../themes/tailwind.css?inline";
import tailwindFonts from "../themes/tailwind-fonts.css?inline";

export const THEME_NAMES = ["analyticstrend", "joy", "tailwind"] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const THEME_TITLES: Record<ThemeName, string> = {
  analyticstrend: "AnalyticsTrend",
  joy: "Joy",
  tailwind: "Tailwind",
};

// The fonts first, then the theme: one stylesheet, as a product loads them.
const CSS: Record<ThemeName, string> = {
  analyticstrend: `${analyticstrendFonts}\n${analyticstrend}`,
  joy: `${joyFonts}\n${joy}`,
  tailwind: `${tailwindFonts}\n${tailwind}`,
};

export const STYLE_ID = "dc-theme";

/** Puts the theme's stylesheet in one `<style id="dc-theme">`, replacing the previous one. */
export function applyTheme(name: ThemeName): void {
  if (typeof document === "undefined") return;
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.head.append(style);
  }
  if (style.textContent !== CSS[name]) style.textContent = CSS[name];
  style.dataset.name = name;
}
