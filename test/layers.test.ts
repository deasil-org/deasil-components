import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const BASE = readFileSync(join(import.meta.dirname, "..", "styles", "base.css"), "utf8");

// jsdom does not implement the @layer cascade, so this moves to the Playwright suite in a later task.
it.skip("product CSS beats component CSS without specificity", () => {
  const style = document.createElement("style");
  style.textContent = `${BASE}
    @layer dc.components { .dc-x.dc-x.dc-x { color: rgb(1 1 1) } }
    .mine { color: rgb(2 2 2) }`;
  document.head.append(style);
  document.body.innerHTML = '<p class="dc-x mine">Text</p>';
  expect(getComputedStyle(document.querySelector("p")!).color).toBe("rgb(2, 2, 2)");
});
