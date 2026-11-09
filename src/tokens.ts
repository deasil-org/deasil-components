/** Every colour token, without the `--dc-color-` prefix. */
export const COLOUR_TOKENS = [
  "surface", "surface-raised", "surface-sidebar", "surface-overlay",
  "text", "text-muted",
  "border", "border-strong",
  "focus",
  "accent", "accent-hover", "on-accent", "accent-soft", "on-accent-soft",
  "neutral", "neutral-hover", "on-neutral", "neutral-soft", "on-neutral-soft",
  "danger", "danger-hover", "on-danger", "danger-soft", "on-danger-soft",
  "success", "success-hover", "on-success", "success-soft", "on-success-soft",
  "warning", "warning-hover", "on-warning", "warning-soft", "on-warning-soft",
  "brand", "on-brand",
  "backdrop",
  "code-surface", "code-text", "code-keyword", "code-string", "code-comment",
  "code-function", "code-control-surface", "code-control-border",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-other",
  "map-1", "map-2", "map-3", "map-4", "map-5", "map-none", "map-outline",
] as const;

export type ColourToken = (typeof COLOUR_TOKENS)[number];

/** The code tokens: the same in light and dark. */
export const SAME_IN_BOTH_MODES: readonly ColourToken[] = [
  "code-surface", "code-text", "code-keyword", "code-string", "code-comment",
  "code-function", "code-control-surface", "code-control-border",
];

/** Every non-colour token, without the `--dc-` prefix. */
export const OTHER_TOKENS = [
  "font-body", "font-heading", "font-mono",
  "font-weight-regular", "font-weight-medium", "font-weight-semibold", "font-weight-bold",
  "text-xs", "text-xs-line-height",
  "text-sm", "text-sm-line-height",
  "text-md", "text-md-line-height",
  "text-lg", "text-lg-line-height",
  "text-xl", "text-xl-line-height",
  "text-2xl", "text-2xl-line-height",
  "text-3xl", "text-3xl-line-height",
  "text-4xl", "text-4xl-line-height",
  "text-display", "text-display-line-height",
  "tracking-tight", "tracking-wide",
  "space-1", "space-2", "space-3", "space-4", "space-5", "space-6", "space-7", "space-8", "space-9",
  "radius-small", "radius-control", "radius-panel", "radius-pill",
  "shadow-raised", "shadow-overlay",
  "control-height-sm", "control-height-md", "control-height-lg",
  "border-width", "focus-ring-width", "focus-ring-offset", "touch-target",
  "opacity-disabled",
  "motion-fast", "motion-normal", "motion-easing",
  "layout-page", "layout-measure", "layout-sidebar",
] as const;

export type OtherToken = (typeof OTHER_TOKENS)[number];

/** Non-colour tokens that a theme sets separately for light and dark. */
export const MODE_TOKENS = ["shadow-raised", "shadow-overlay"] as const;

export type ModeToken = (typeof MODE_TOKENS)[number];

/** Colour values: `#rrggbb`, or `rgb(r g b / a)` for `backdrop` only. */
export type ThemeColours = Record<ColourToken, string>;

/** Everything a theme sets for one mode. */
export type ThemeMode = Record<ColourToken | ModeToken, string>;

export type Theme = {
  name: string;
  light: ThemeMode;
  dark: ThemeMode;
  other: Record<Exclude<OtherToken, ModeToken>, string>;
};

/** The custom property for a token: `--dc-color-<token>` for colours, `--dc-<token>` otherwise. */
export function cssName(token: string): string {
  return (COLOUR_TOKENS as readonly string[]).includes(token)
    ? `--dc-color-${token}`
    : `--dc-${token}`;
}
