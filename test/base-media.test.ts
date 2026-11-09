import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { theme as analyticstrend } from "../themes/analyticstrend";
import { theme as joy } from "../themes/joy";
import { theme as tailwind } from "../themes/tailwind";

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
  it.each(["(prefers-reduced-motion: reduce)", "(pointer: coarse)"])(
    "%s also applies inside a nested themed region",
    (query) => {
      expect(mediaRule(query).selector).toContain("[data-theme][data-theme]");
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
