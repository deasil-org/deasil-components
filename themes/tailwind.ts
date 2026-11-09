import type { Theme } from "../src/tokens";

// Modelled on Tailwind CSS's default theme (MIT). Independent of, and not
// affiliated with, Tailwind Labs.
//
// Values read from tailwindcss 3.4.19: the default palette in
// src/public/colors.js, and theme.borderRadius, boxShadow and fontSize from
// stubs/config.full.js. Blue is the accent, zinc the neutral, red the danger,
// green the success and amber the warning. Step names are used in the
// comments (blue-600 is Tailwind's blue 600). themes/tailwind.css writes these
// same values, and test/themes.test.ts holds the two together and holds every
// pair to WCAG 2.2.
//
// Moves for contrast, one palette step each:
// - Light: blue-500, green-600 and amber-600 give white text under 4.5:1, so
//   the accent is blue-600, the success green-700 and the warning amber-700,
//   each with the next step for hover. zinc-400 as a control boundary gives
//   2.5:1, so border-strong is zinc-500.
// - Dark: the 500 steps do not carry text on near-black as well as the 400
//   steps, so accent, danger, success and warning are the 400 steps, with the
//   300 steps for hover.
//
// Tokens Tailwind never defines are marked "chosen" and drawn from its palette.

export const theme: Theme = {
  name: "Tailwind",
  light: {
    // white, zinc-50 and white. Chosen: the sidebar is zinc-100.
    surface: "#ffffff",
    "surface-raised": "#fafafa",
    "surface-sidebar": "#f4f4f5",
    "surface-overlay": "#ffffff",
    // zinc-900 and zinc-600 (zinc-500 gives 4.4:1 on the sidebar).
    text: "#18181b",
    "text-muted": "#52525b",
    // zinc-200 draws rules; zinc-500 draws control boundaries (moved from 400).
    border: "#e4e4e7",
    "border-strong": "#71717a",
    // Tailwind's focus ring is blue-500.
    focus: "#3b82f6",
    accent: "#2563eb",
    "accent-hover": "#1d4ed8",
    "on-accent": "#ffffff",
    "accent-soft": "#dbeafe",
    "on-accent-soft": "#1e40af",
    neutral: "#52525b",
    "neutral-hover": "#3f3f46",
    "on-neutral": "#ffffff",
    "neutral-soft": "#f4f4f5",
    "on-neutral-soft": "#27272a",
    danger: "#dc2626",
    "danger-hover": "#b91c1c",
    "on-danger": "#ffffff",
    "danger-soft": "#fee2e2",
    "on-danger-soft": "#991b1b",
    success: "#15803d",
    "success-hover": "#166534",
    "on-success": "#ffffff",
    "success-soft": "#dcfce7",
    "on-success-soft": "#166534",
    warning: "#b45309",
    "warning-hover": "#92400e",
    "on-warning": "#ffffff",
    "warning-soft": "#fef3c7",
    "on-warning-soft": "#92400e",
    brand: "#2563eb",
    "on-brand": "#ffffff",
    // Chosen: zinc-950 at half strength.
    backdrop: "rgb(9 9 11 / 0.5)",
    // Chosen. A code block is a dark panel in both modes: zinc-950 with
    // zinc-100 text, violet-300 keywords, emerald-300 strings, amber-300
    // functions and zinc-400 comments.
    "code-surface": "#09090b",
    "code-text": "#f4f4f5",
    "code-keyword": "#c4b5fd",
    "code-string": "#6ee7b7",
    "code-comment": "#a1a1aa",
    "code-function": "#fcd34d",
    "code-control-surface": "#27272a",
    "code-control-border": "#71717a",
    // Chosen. Five hues that are not the accent (blue) or the danger (red):
    // amber, sky, rose, violet, emerald. Slot order keeps rose and amber from
    // sitting together for a deutan reader. The steps are 600, except violet-500
    // and, in dark, rose-500; each clears 3:1 on every surface.
    "chart-1": "#d97706",
    "chart-2": "#0284c7",
    "chart-3": "#e11d48",
    "chart-4": "#8b5cf6",
    "chart-5": "#059669",
    // The "other" series follows border-strong.
    "chart-other": "#71717a",
    // Chosen. Blue in five steps, darker as visitors rise:
    // blue-200, 400, 500, 700 and 950.
    "map-1": "#bfdbfe",
    "map-2": "#60a5fa",
    "map-3": "#3b82f6",
    "map-4": "#1d4ed8",
    "map-5": "#172554",
    "map-none": "#f4f4f5",
    // The outline follows text.
    "map-outline": "#18181b",
    // boxShadow md and xl.
    "shadow-raised": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    "shadow-overlay": "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  },
  dark: {
    // zinc-950, zinc-900 and zinc-900. Chosen: the sidebar is zinc-900.
    surface: "#09090b",
    "surface-raised": "#18181b",
    "surface-sidebar": "#18181b",
    "surface-overlay": "#18181b",
    // zinc-100 and zinc-400.
    text: "#f4f4f5",
    "text-muted": "#a1a1aa",
    // Chosen: zinc-800 draws rules, zinc-500 draws control boundaries.
    border: "#27272a",
    "border-strong": "#71717a",
    focus: "#60a5fa",
    accent: "#60a5fa",
    "accent-hover": "#93c5fd",
    "on-accent": "#09090b",
    "accent-soft": "#172554",
    "on-accent-soft": "#bfdbfe",
    neutral: "#d4d4d8",
    "neutral-hover": "#e4e4e7",
    "on-neutral": "#09090b",
    "neutral-soft": "#27272a",
    "on-neutral-soft": "#e4e4e7",
    danger: "#f87171",
    "danger-hover": "#fca5a5",
    "on-danger": "#09090b",
    "danger-soft": "#450a0a",
    "on-danger-soft": "#fecaca",
    success: "#4ade80",
    "success-hover": "#86efac",
    "on-success": "#09090b",
    "success-soft": "#052e16",
    "on-success-soft": "#bbf7d0",
    warning: "#fbbf24",
    "warning-hover": "#fcd34d",
    "on-warning": "#09090b",
    "warning-soft": "#451a03",
    "on-warning-soft": "#fde68a",
    brand: "#60a5fa",
    "on-brand": "#09090b",
    backdrop: "rgb(0 0 0 / 0.6)",
    "code-surface": "#09090b",
    "code-text": "#f4f4f5",
    "code-keyword": "#c4b5fd",
    "code-string": "#6ee7b7",
    "code-comment": "#a1a1aa",
    "code-function": "#fcd34d",
    "code-control-surface": "#27272a",
    "code-control-border": "#71717a",
    // Chosen. The same five hues, with rose and violet at 500 for the dark
    // lightness band, which tops out at an OKLCH lightness of 0.67.
    "chart-1": "#d97706",
    "chart-2": "#0284c7",
    "chart-3": "#f43f5e",
    "chart-4": "#8b5cf6",
    "chart-5": "#059669",
    "chart-other": "#71717a",
    // Chosen. Lighter as visitors rise: blue-950, 900, 700, 500 and 300.
    "map-1": "#172554",
    "map-2": "#1e3a8a",
    "map-3": "#1d4ed8",
    "map-4": "#3b82f6",
    "map-5": "#93c5fd",
    "map-none": "#27272a",
    "map-outline": "#f4f4f5",
    // Tailwind draws shadows in black at the same strength in both modes.
    "shadow-raised": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
    "shadow-overlay": "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
  },
  other: {
    // The system UI stack, and Tailwind's mono stack.
    "font-body": 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
    "font-heading": 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
    "font-mono": 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
    "font-weight-regular": "400",
    "font-weight-medium": "500",
    "font-weight-semibold": "600",
    "font-weight-bold": "700",
    // fontSize xs, sm, base, lg, xl, 2xl, 3xl, 4xl and 5xl, each with its own
    // line height (rem values at a 16px root).
    "text-xs": "12px",
    "text-xs-line-height": "1.3333",
    "text-sm": "14px",
    "text-sm-line-height": "1.4286",
    "text-md": "16px",
    "text-md-line-height": "1.5",
    "text-lg": "18px",
    "text-lg-line-height": "1.5556",
    "text-xl": "20px",
    "text-xl-line-height": "1.4",
    "text-2xl": "24px",
    "text-2xl-line-height": "1.3333",
    "text-3xl": "30px",
    "text-3xl-line-height": "1.2",
    "text-4xl": "36px",
    "text-4xl-line-height": "1.1111",
    "text-display": "48px",
    "text-display-line-height": "1",
    // Tailwind's tracking-tight is -0.025em and tracking-widest 0.1em.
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
    // rounded (0.25rem), rounded-md (0.375rem) and rounded-xl (0.75rem).
    "radius-small": "4px",
    "radius-control": "6px",
    "radius-panel": "12px",
    "radius-pill": "9999px",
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
