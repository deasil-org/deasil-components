import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  contrastRatio,
  oklabDistance,
  oklchChroma,
  oklchLightness,
  simulate,
} from "../src/colour";
import {
  COLOUR_TOKENS,
  MODE_TOKENS,
  OTHER_TOKENS,
  SAME_IN_BOTH_MODES,
  cssName,
  type ColourToken,
  type Theme,
} from "../src/tokens";
import { theme as analyticstrend } from "../themes/analyticstrend";
import { theme as joy } from "../themes/joy";
import { theme as tailwind } from "../themes/tailwind";
import { readFileSync } from "node:fs";
import { LAYER_ORDER, readThemeCss, splitThemeLayer } from "./theme-css";

// Each later theme adds itself here and must pass everything below.
const THEMES: { theme: Theme; css: string }[] = [
  { theme: analyticstrend, css: "themes/analyticstrend.css" },
  { theme: joy, css: "themes/joy.css" },
  { theme: tailwind, css: "themes/tailwind.css" },
];

const TONES = ["accent", "neutral", "danger", "success", "warning"] as const;
const CODE_FOREGROUNDS = ["code-text", "code-keyword", "code-string", "code-comment", "code-function"] as const;
const SERIES = [1, 2, 3, 4, 5].map((n) => `chart-${n}`) as ColourToken[];
const MAP = [1, 2, 3, 4, 5].map((n) => `map-${n}`) as ColourToken[];
const MODE_NAMES: readonly string[] = MODE_TOKENS;
const NON_MODE_OTHER = OTHER_TOKENS.filter((t) => !MODE_NAMES.includes(t));

describe.each(THEMES)("$theme.name theme", ({ theme, css }) => {
  const parsed = readThemeCss(resolve(process.cwd(), css));
  const dcNames = (block: Record<string, string>) => Object.keys(block).filter((k) => k.startsWith("--dc-")).sort();

  it("keeps every rule in @layer dc.theme, after the order statement", () => {
    // Layered, a product's own `:root` or `html` rule wins whatever its
    // specificity or import order; and the floors in base.css's dc.adapt win
    // over the theme.
    const { inside, outside } = splitThemeLayer(readFileSync(resolve(process.cwd(), css), "utf8"));
    expect(outside).toBe(LAYER_ORDER);
    expect(inside).toContain("--dc-color-surface:");
  });

  it("sets every token", () => {
    // Light holds every token. Dark holds every colour and the two shadows,
    // and nothing else.
    expect(dcNames(parsed.light)).toEqual([...COLOUR_TOKENS, ...OTHER_TOKENS].map(cssName).sort());
    expect(dcNames(parsed.dark)).toEqual([...COLOUR_TOKENS, ...MODE_TOKENS].map(cssName).sort());
  });

  it("its CSS matches its TypeScript", () => {
    for (const mode of ["light", "dark"] as const) {
      for (const token of [...COLOUR_TOKENS, ...MODE_TOKENS]) {
        expect(parsed[mode][cssName(token)]?.toLowerCase(), `${mode} ${token}`).toBe(
          theme[mode][token].toLowerCase(),
        );
      }
    }
    for (const token of NON_MODE_OTHER) {
      expect(parsed.light[cssName(token)], token).toBe(theme.other[token as keyof Theme["other"]]);
    }
  });

  it("writes literal values, never var()", () => {
    for (const block of [parsed.light, parsed.dark, parsed.system]) {
      for (const value of Object.values(block)) expect(value).not.toMatch(/var\(/);
    }
  });

  it("declares color-scheme for each block", () => {
    expect(parsed.light["color-scheme"]).toBe("light");
    expect(parsed.dark["color-scheme"]).toBe("dark");
    expect(parsed.system["color-scheme"]).toBe("dark");
  });

  it("system dark equals explicit dark", () => {
    expect(parsed.system).toEqual(parsed.dark);
  });

  it("code colours are the same in both modes", () => {
    for (const token of SAME_IN_BOTH_MODES) {
      expect(theme.dark[token], token).toBe(theme.light[token]);
    }
  });

  describe.each(["light", "dark"] as const)("%s mode", (mode) => {
    const c = theme[mode];
    const ratio = (fg: ColourToken, bg: ColourToken) => contrastRatio(c[fg], c[bg]);

    it("text pairs clear 4.5:1", () => {
      const pairs: [ColourToken, ColourToken][] = [];
      for (const fg of ["text", "text-muted"] as const) {
        for (const bg of ["surface", "surface-raised", "surface-sidebar", "surface-overlay"] as const) {
          pairs.push([fg, bg]);
        }
      }
      for (const tone of TONES) {
        pairs.push([`on-${tone}`, tone], [`on-${tone}`, `${tone}-hover`], [`on-${tone}-soft`, `${tone}-soft`]);
      }
      // Text written in a tone colour.
      for (const tone of ["accent", "danger", "success", "warning"] as const) {
        pairs.push([tone, "surface"], [tone, "surface-raised"]);
      }
      for (const fg of CODE_FOREGROUNDS) pairs.push([fg, "code-surface"]);
      pairs.push(["code-text", "code-control-surface"], ["on-brand", "brand"]);
      for (const [fg, bg] of pairs) {
        expect(ratio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });

    it("control boundaries and focus clear 3:1", () => {
      const pairs: [ColourToken, ColourToken][] = [];
      for (const fg of ["border-strong", "focus", "chart-other", ...SERIES] as ColourToken[]) {
        pairs.push([fg, "surface"], [fg, "surface-raised"]);
        if (fg === "border-strong" || fg === "focus") {
          pairs.push([fg, "surface-sidebar"], [fg, "surface-overlay"]);
        }
      }
      pairs.push(["warning", "surface"], ["code-control-border", "code-surface"]);
      for (const [fg, bg] of pairs) {
        expect(ratio(fg, bg), `${fg} on ${bg}`).toBeGreaterThanOrEqual(3);
      }
    });

    describe("chart palette tells series apart", () => {
      // AnalyticsTrend's thresholds. Adjacent slots only: series are assigned in order and
      // never skip one.
      const band = mode === "light" ? [0.43, 0.77] : [0.48, 0.67];
      const palette = SERIES.map((t) => c[t]);
      const neighbours = palette.slice(1).map((x, i) => [palette[i]!, x] as const);

      it("keeps every series inside the mode's lightness band", () => {
        for (const hex of palette) {
          expect(oklchLightness(hex), hex).toBeGreaterThanOrEqual(band[0]!);
          expect(oklchLightness(hex), hex).toBeLessThanOrEqual(band[1]!);
        }
      });

      it("keeps every series saturated enough to read as a colour, not grey", () => {
        for (const hex of palette) expect(oklchChroma(hex), hex).toBeGreaterThanOrEqual(0.1);
      });

      it("keeps neighbours 8 apart for protan and deutan readers", () => {
        for (const [a, b] of neighbours) {
          for (const kind of ["protan", "deutan"] as const) {
            expect(oklabDistance(simulate(a, kind), simulate(b, kind)), `${a} vs ${b}, ${kind}`).toBeGreaterThanOrEqual(8);
          }
        }
      });

      it("keeps neighbours 15 apart with full colour vision", () => {
        for (const [a, b] of neighbours) {
          expect(oklabDistance(a, b), `${a} vs ${b}`).toBeGreaterThanOrEqual(15);
        }
      });

      it("uses five distinct colours, none of them the accent or danger", () => {
        expect(new Set(palette).size).toBe(5);
        expect(palette).not.toContain(c.accent);
        expect(palette).not.toContain(c.danger);
        expect(c.danger).not.toBe(c.accent);
      });
    });

    describe("map ramp steps read as rising", () => {
      // A sequential ramp starts near the surface by design, and a map carries a data table and an outline on the focused shape.
      // Darker in light, lighter in dark, each step clearly more than the last.
      const direction = mode === "light" ? -1 : 1;
      const ramp = MAP.map((t) => c[t]);

      it("steps evenly in one direction", () => {
        for (let i = 1; i < ramp.length; i++) {
          const step = (oklchLightness(ramp[i]!) - oklchLightness(ramp[i - 1]!)) * direction;
          expect(step, `band ${i + 1}`).toBeGreaterThanOrEqual(0.08);
        }
      });

      it("keeps the first band apart from a shape with no visitors", () => {
        expect(oklabDistance(ramp[0]!, c["map-none"])).toBeGreaterThanOrEqual(5);
      });

      it("makes the strongest band stand out from the surface", () => {
        expect(oklabDistance(ramp[4]!, c.surface)).toBeGreaterThanOrEqual(45);
      });
    });
  });
});
