import type { Theme } from "../src/tokens";

// Modelled on MUI Joy UI's default theme (MIT). Independent of, and not
// affiliated with, MUI.
//
// Values read from @mui/joy 5.0.0-beta.52 (the latest 5.x), extendTheme()
// and its colors: primary is blue, neutral is grey, danger is red, success is
// green and warning is yellow. Joy's step names are used in the comments
// (blue-500 is Joy's primary 500). themes/joy.css writes these same values,
// and test/themes.test.ts holds the two together and holds every pair to
// WCAG 2.2.
//
// Moves for contrast. Joy draws its solid tones in the 500 step in both
// modes, and that step is too dark to read as text on Joy's black body. In
// dark mode every accent, danger, success and warning is therefore the 400
// step (one step lighter), with the 300 step for hover, and every on-colour
// is black. Light mode needed no moves except the control border noted below.
//
// Tokens Joy never defines are marked "chosen" and drawn from Joy's palette.

export const theme: Theme = {
  name: "Joy",
  light: {
    // background.body, background.surface, a sidebar one step down
    // (neutral-100, chosen), background.popup.
    surface: "#ffffff",
    "surface-raised": "#fbfcfe",
    "surface-sidebar": "#f0f4f8",
    "surface-overlay": "#ffffff",
    // text.primary (neutral-800) and text.secondary (neutral-700).
    text: "#171a1c",
    "text-muted": "#32383e",
    // Chosen: neutral-200 draws rules. neutral-500 draws the boundary of a
    // control; neutral-400 gives only 2.4:1, so it moved one step darker.
    border: "#dde7ee",
    "border-strong": "#636b74",
    // focusVisible is primary-500.
    focus: "#0b6bcb",
    accent: "#0b6bcb",
    "accent-hover": "#185ea5",
    "on-accent": "#ffffff",
    "accent-soft": "#e3effb",
    "on-accent-soft": "#12467b",
    neutral: "#636b74",
    "neutral-hover": "#555e68",
    "on-neutral": "#ffffff",
    "neutral-soft": "#f0f4f8",
    "on-neutral-soft": "#32383e",
    danger: "#c41c1c",
    "danger-hover": "#a51818",
    "on-danger": "#ffffff",
    "danger-soft": "#fce4e4",
    "on-danger-soft": "#7d1212",
    success: "#1f7a1f",
    "success-hover": "#136c13",
    "on-success": "#ffffff",
    "success-soft": "#e3fbe3",
    "on-success-soft": "#0a470a",
    warning: "#9a5b13",
    "warning-hover": "#72430d",
    "on-warning": "#ffffff",
    "warning-soft": "#fdf0e1",
    "on-warning-soft": "#492b08",
    brand: "#0b6bcb",
    "on-brand": "#ffffff",
    // Chosen: neutral-900 at half strength.
    backdrop: "rgb(11 13 14 / 0.5)",
    // Chosen. A code block is a dark panel in both modes: neutral-900 with
    // neutral-100 text, and Joy's 300 steps for keywords, strings and
    // functions.
    "code-surface": "#0b0d0e",
    "code-text": "#f0f4f8",
    "code-keyword": "#97c3f0",
    "code-string": "#a1e8a1",
    "code-comment": "#9fa6ad",
    "code-function": "#f3c896",
    "code-control-surface": "#171a1c",
    "code-control-border": "#636b74",
    // Chosen. Joy has four hues with chroma (blue, yellow, red, green) and a
    // fifth is needed, so a purple of our own joins them: Joy has none. Each
    // sits between Joy's 400 and 500 steps so it clears 3:1 on white (the 400
    // steps do not) without being the accent or the danger. Slots 1 to 5:
    // red, blue, orange (Joy's yellow), purple, green. Red and green are kept
    // apart because a deutan reader confuses them.
    "chart-1": "#d04848",
    "chart-2": "#2f7bcb",
    "chart-3": "#c7701a",
    "chart-4": "#8a57d6",
    "chart-5": "#2e8b2e",
    // The "other" series follows border-strong.
    "chart-other": "#636b74",
    // Chosen. Joy's blue in five steps, darker as visitors rise:
    // blue-200, 300, 400, 600 and 800.
    "map-1": "#c7dff7",
    "map-2": "#97c3f0",
    "map-3": "#4393e4",
    "map-4": "#185ea5",
    "map-5": "#0a2744",
    "map-none": "#f0f4f8",
    // The outline follows text.
    "map-outline": "#171a1c",
    // shadow.md, without Joy's zero-size ring.
    "shadow-raised": "0 2px 8px -2px rgb(21 21 21 / 0.08), 0 6px 12px -2px rgb(21 21 21 / 0.08)",
    // shadow.lg, likewise.
    "shadow-overlay": "0 2px 8px -2px rgb(21 21 21 / 0.08), 0 12px 16px -4px rgb(21 21 21 / 0.08)",
  },
  dark: {
    // background.body (black), background.surface (neutral-900), a sidebar
    // on neutral-900 (chosen), background.popup (black).
    surface: "#000000",
    "surface-raised": "#0b0d0e",
    "surface-sidebar": "#0b0d0e",
    "surface-overlay": "#000000",
    // text.primary (neutral-100) and text.secondary (neutral-300).
    text: "#f0f4f8",
    "text-muted": "#cdd7e1",
    // Chosen: neutral-700 draws rules, neutral-500 draws control boundaries.
    border: "#32383e",
    "border-strong": "#636b74",
    // primary-400. Joy's 500 is too dark to carry accent text on black, so it
    // moved one step lighter.
    focus: "#4393e4",
    accent: "#4393e4",
    "accent-hover": "#97c3f0",
    "on-accent": "#000000",
    "accent-soft": "#0a2744",
    "on-accent-soft": "#c7dff7",
    // Neutral solid: neutral-300, well above Joy's 500, so it holds black text.
    neutral: "#cdd7e1",
    "neutral-hover": "#dde7ee",
    "on-neutral": "#000000",
    "neutral-soft": "#171a1c",
    "on-neutral-soft": "#dde7ee",
    danger: "#e47474",
    "danger-hover": "#f09898",
    "on-danger": "#000000",
    "danger-soft": "#430a0a",
    "on-danger-soft": "#f7c5c5",
    success: "#51bc51",
    "success-hover": "#a1e8a1",
    "on-success": "#000000",
    "success-soft": "#042f04",
    "on-success-soft": "#c7f7c7",
    warning: "#ea9a3e",
    "warning-hover": "#f3c896",
    "on-warning": "#000000",
    "warning-soft": "#2e1b05",
    "on-warning-soft": "#fce1c2",
    brand: "#4393e4",
    "on-brand": "#000000",
    backdrop: "rgb(0 0 0 / 0.6)",
    "code-surface": "#0b0d0e",
    "code-text": "#f0f4f8",
    "code-keyword": "#97c3f0",
    "code-string": "#a1e8a1",
    "code-comment": "#9fa6ad",
    "code-function": "#f3c896",
    "code-control-surface": "#171a1c",
    "code-control-border": "#636b74",
    // Chosen. The same five families as light, lightened for black; the dark
    // band tops out at an OKLCH lightness of 0.67.
    "chart-1": "#e26262",
    // A little deeper than the accent, which a series may not be.
    "chart-2": "#3f8add",
    "chart-3": "#cf7a22",
    "chart-4": "#9c6fe0",
    "chart-5": "#3fae3f",
    "chart-other": "#636b74",
    // Chosen. Lighter as visitors rise: blue-800, 700, 600, 400 and 300.
    "map-1": "#0a2744",
    "map-2": "#12467b",
    "map-3": "#185ea5",
    "map-4": "#4393e4",
    "map-5": "#97c3f0",
    "map-none": "#171a1c",
    "map-outline": "#f0f4f8",
    // Joy's dark shadows use a black channel at 0.6.
    "shadow-raised": "0 2px 8px -2px rgb(0 0 0 / 0.6), 0 6px 12px -2px rgb(0 0 0 / 0.6)",
    "shadow-overlay": "0 2px 8px -2px rgb(0 0 0 / 0.6), 0 12px 16px -4px rgb(0 0 0 / 0.6)",
  },
  other: {
    // Inter, with Joy's own fallback stack.
    "font-body": '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    "font-heading": '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    // Joy's code font, Source Code Pro, is not bundled, so the system stack stands alone.
    "font-mono": 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    // Joy's weights are 300, 500, 600 and 700; regular stays 400 so the
    // bundled Inter weights cover every step.
    "font-weight-regular": "400",
    "font-weight-medium": "500",
    "font-weight-semibold": "600",
    "font-weight-bold": "700",
    // fontSize xs to xl4 (12, 14, 16, 18, 20, 24, 30, 36 px). Joy defines
    // nothing larger, so display (48px) and the line heights from xl up are
    // chosen. Joy's lineHeight xs, sm, md and lg are 1.33334, 1.42858, 1.5
    // and 1.55556.
    "text-xs": "12px",
    "text-xs-line-height": "1.33334",
    "text-sm": "14px",
    "text-sm-line-height": "1.42858",
    "text-md": "16px",
    "text-md-line-height": "1.5",
    "text-lg": "18px",
    "text-lg-line-height": "1.55556",
    "text-xl": "20px",
    "text-xl-line-height": "1.4",
    "text-2xl": "24px",
    "text-2xl-line-height": "1.33334",
    "text-3xl": "30px",
    "text-3xl-line-height": "1.2",
    "text-4xl": "36px",
    "text-4xl-line-height": "1.2",
    "text-display": "48px",
    "text-display-line-height": "1.1",
    // Joy sets -0.025em on its headings; wide is chosen.
    "tracking-tight": "-0.025em",
    "tracking-wide": "0.1em",
    "space-1": "4px",
    "space-2": "8px",
    "space-3": "12px",
    "space-4": "16px",
    "space-5": "24px",
    "space-6": "32px",
    "space-7": "48px",
    "space-8": "64px",
    "space-9": "96px",
    // radius sm, md and lg.
    "radius-small": "6px",
    "radius-control": "8px",
    "radius-panel": "12px",
    "radius-pill": "999px",
    "control-height-sm": "32px",
    "control-height-md": "40px",
    "control-height-lg": "48px",
    "border-width": "1px",
    "focus-ring-width": "2px",
    "focus-ring-offset": "2px",
    "touch-target": "44px",
    "opacity-disabled": "0.5",
    "motion-fast": "120ms",
    "motion-normal": "200ms",
    "motion-easing": "ease-out",
    "layout-page": "1140px",
    "layout-measure": "45.4em",
    "layout-sidebar": "248px",
  },
};
