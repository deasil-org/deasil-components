import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { openStory } from "./support.ts";

const BASE = readFileSync(join(import.meta.dirname, "..", "..", "styles", "base.css"), "utf8");

// jsdom has no @layer cascade, so the rule that a product's CSS beats the library's is checked here.
test("a product's unlayered rule beats a component rule of higher specificity", async ({ page }) => {
  await page.setContent(`<!doctype html><html><head><style>${BASE}
    @layer dc.components { .dc-x.dc-x.dc-x { color: rgb(1 1 1) } }
    .mine { color: rgb(2 2 2) }</style></head><body><p class="dc-x mine">Text</p></body></html>`);
  expect(await page.locator("p").evaluate((element) => getComputedStyle(element).color)).toBe("rgb(2, 2, 2)");
});

// The shipped component CSS is inside the layer the rule above relies on: no `.dc-` rule sits outside a
// layer, where it would outrank a product's own, and the layer holds the components' rules.
test("the built component CSS sits inside @layer dc.components", async ({ page }) => {
  await openStory(page, "button--variants-and-tones");
  const found = await page.evaluate(() => {
    const unlayered: string[] = [];
    const layered: string[] = [];
    const walk = (rules: CSSRuleList, layer: string | null) => {
      for (const rule of rules) {
        if (rule instanceof CSSLayerBlockRule) walk(rule.cssRules, layer ? `${layer}.${rule.name}` : rule.name);
        else if (rule instanceof CSSStyleRule && rule.selectorText.includes(".dc-")) {
          if (layer === "dc.components") layered.push(rule.selectorText);
          else if (!layer?.startsWith("dc.")) unlayered.push(rule.selectorText);
        } else if ("cssRules" in rule && !(rule instanceof CSSLayerStatementRule)) {
          walk((rule as CSSGroupingRule).cssRules, layer);
        }
      }
    };
    for (const sheet of document.styleSheets) {
      try {
        walk(sheet.cssRules, null);
      } catch {
        // A stylesheet from another origin cannot be read; the build has none.
      }
    }
    return { unlayered, layered };
  });
  expect(found.unlayered).toEqual([]);
  expect(found.layered).toContain(".dc-button");
  expect(found.layered.length).toBeGreaterThan(100);
});
