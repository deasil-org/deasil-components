import { readFileSync } from "node:fs";

export type ThemeCss = {
  light: Record<string, string>;
  dark: Record<string, string>;
  system: Record<string, string>;
};

/** The text between the braces that follow `selector`, found by counting braces. */
function blockAfter(css: string, selector: string, from = 0): { body: string; end: number } {
  const start = css.indexOf(selector, from);
  if (start === -1) throw new Error(`No block for ${selector}`);
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    if (css[i] === "}" && --depth === 0) return { body: css.slice(open + 1, i), end: i };
  }
  throw new Error(`Unclosed block for ${selector}`);
}

/** Custom properties and `color-scheme`, with comments removed. */
function declarations(body: string): Record<string, string> {
  const result: Record<string, string> = {};
  const text = body.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const match of text.matchAll(/(--[a-z0-9-]+|color-scheme)\s*:\s*([^;]+);/g)) {
    result[match[1]!] = match[2]!.trim();
  }
  return result;
}

/** The layer order every stylesheet of the library starts with, weakest layer first. */
export const LAYER_ORDER = "@layer dc.reset, dc.base, dc.theme, dc.components, dc.adapt;";

/** The theme's CSS with comments removed, and what is left once its `@layer dc.theme` block is taken out. */
export function splitThemeLayer(css: string): { inside: string; outside: string } {
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const { body, end } = blockAfter(bare, "@layer dc.theme {");
  const start = bare.indexOf("@layer dc.theme {");
  return { inside: body, outside: (bare.slice(0, start) + bare.slice(end + 1)).trim() };
}

/** Reads a theme's three blocks, each found by its selector. The blocks sit in `@layer dc.theme`. */
export function readThemeCss(path: string): ThemeCss {
  const css = splitThemeLayer(readFileSync(path, "utf8")).inside.replace(/^ {2}/gm, "");
  const light = blockAfter(css, ":root,\n[data-theme] {");
  const dark = blockAfter(css, '[data-theme="dark"] {', light.end);
  const media = blockAfter(css, "@media (prefers-color-scheme: dark)", dark.end);
  const system = blockAfter(media.body, ':root:not([data-theme="light"])');
  return {
    light: declarations(light.body),
    dark: declarations(dark.body),
    system: declarations(system.body),
  };
}
