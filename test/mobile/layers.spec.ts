import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";

const BASE = readFileSync(join(import.meta.dirname, "..", "..", "styles", "base.css"), "utf8");

// jsdom has no @layer cascade, so the rule that a product's CSS beats the library's is checked here.
test("a product's unlayered rule beats a component rule of higher specificity", async ({ page }) => {
  await page.setContent(`<!doctype html><html><head><style>${BASE}
    @layer dc.components { .dc-x.dc-x.dc-x { color: rgb(1 1 1) } }
    .mine { color: rgb(2 2 2) }</style></head><body><p class="dc-x mine">Text</p></body></html>`);
  expect(await page.locator("p").evaluate((element) => getComputedStyle(element).color)).toBe("rgb(2, 2, 2)");
});
