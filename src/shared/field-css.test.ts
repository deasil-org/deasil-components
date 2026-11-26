import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A field's box (border, fill) is its group; the input inside is narrower by
// the group's padding. A browser that autofills an input paints its own fill
// on the input alone, so a saved email, password or one-time code showed as a
// coloured box short of the field's edges (AnalyticsTrend's sign-in,
// 2026-11-25). The browser's fill cannot be overridden, only covered, so the
// input covers it with the group's fill, and the group itself shows that it
// was filled, edge to edge.
const css = readFileSync(join(import.meta.dirname, "field.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

/** The declarations of every rule naming exactly this selector. */
function ruleFor(selector: string): string {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selectors]) => selectors!.split(",").some((each) => each.trim() === selector))
    .map(([, , body]) => body)
    .join("\n");
}

describe("an autofilled field", () => {
  it("fills the group from one value the input can share", () => {
    expect(ruleFor(".dc-field-group")).toMatch(/--dc-field-fill:\s*var\(--dc-color-surface\)/);
    expect(ruleFor(".dc-field-group")).toMatch(/background:\s*var\(--dc-field-fill\)/);
  });

  it("covers the browser's fill on the input with the group's, text in the field's colour", () => {
    for (const input of [".dc-field-group input:autofill", ".dc-field-group input:-webkit-autofill"]) {
      const rule = ruleFor(input);
      expect(rule, input).toMatch(/box-shadow:\s*inset 0 0 0 100vmax var\(--dc-field-fill\)/);
      expect(rule, input).toMatch(/-webkit-text-fill-color:\s*var\(--dc-color-text\)/);
    }
  });

  it("tints the whole group, border to border, while it holds an autofilled value", () => {
    // Each pseudo-class in a rule of its own: a browser that does not know one
    // drops the whole rule it is in.
    for (const group of [".dc-field-group:has(input:autofill)", ".dc-field-group:has(input:-webkit-autofill)"]) {
      expect(ruleFor(group), group).toMatch(/--dc-field-fill:\s*var\(--dc-color-accent-soft\)/);
    }
  });
});
