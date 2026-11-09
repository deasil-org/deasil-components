import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const CSS = readFileSync(join(import.meta.dirname, "..", "src", "shared", "responsive-overlay.css"), "utf8");

it("sizes the sheet to the visible area, with vh as the fallback", () => {
  const body = /\.dc-sheet\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? "";
  const heights = [...body.matchAll(/max-height:\s*([^;]+);/g)].map((match) => match[1]);
  expect(heights).toEqual(["85vh", "85dvh"]);
});
