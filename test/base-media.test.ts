import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { theme as analyticstrend } from "../themes/analyticstrend";
import { theme as joy } from "../themes/joy";
import { theme as tailwind } from "../themes/tailwind";
import { LAYER_ORDER } from "./theme-css";

const BASE = readFileSync(join(import.meta.dirname, "..", "styles", "base.css"), "utf8");
const THEMES = [analyticstrend, joy, tailwind];

/** The selector and body of the rule inside the `@media` block that starts with `query`. */
function mediaRule(query: string): { selector: string; body: string } {
  const start = BASE.indexOf(`@media ${query}`);
  if (start === -1) throw new Error(`No @media ${query} in base.css`);
  const match = /\{\s*([^{}]+?)\s*\{([^}]*)\}/.exec(BASE.slice(start));
  if (!match) throw new Error(`No rule inside @media ${query}`);
  return { selector: match[1]!, body: match[2]! };
}

describe("base.css media rules", () => {
  it("declares the layer order first", () => {
    expect(BASE.replace(/\/\*[\s\S]*?\*\//g, "").trim().startsWith(LAYER_ORDER)).toBe(true);
  });

  it.each(["(prefers-reduced-motion: reduce)", "(pointer: coarse)"])(
    "%s sits in @layer dc.adapt, with ordinary selectors that also reach a nested themed region",
    (query) => {
      // The floors beat the themes by layer, not by a doubled selector, so a
      // product's unlayered rule can still win.
      const { selector } = mediaRule(query);
      expect(selector).toMatch(/:root/);
      expect(selector).toMatch(/\[data-theme\]/);
      expect(selector).not.toMatch(/:root:root|\[data-theme\]\[data-theme\]/);
      // The nearest `@layer` block opened before the media query is dc.adapt, and it is still open.
      const before = BASE.slice(0, BASE.indexOf(`@media ${query}`));
      expect(before.lastIndexOf("@layer dc.adapt {")).toBeGreaterThan(before.lastIndexOf("\n}\n"));
    },
  );

  it("sets the coarse-pointer heights to the values every theme uses", () => {
    const { body } = mediaRule("(pointer: coarse)");
    const sm = /--dc-control-height-sm:\s*max\((\d+px),/.exec(body)?.[1];
    const md = /--dc-control-height-md:\s*max\((\d+px),/.exec(body)?.[1];
    expect(sm, "coarse-pointer small height not found").toBeDefined();
    expect(md, "coarse-pointer medium height not found").toBeDefined();
    for (const theme of THEMES) {
      expect(
        [theme.other["control-height-sm"], theme.other["control-height-md"]],
        `Theme "${theme.name}" has other control heights than base.css's coarse-pointer rule; update that rule in styles/base.css`,
      ).toEqual([sm, md]);
    }
  });
});
