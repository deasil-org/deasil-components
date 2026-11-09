import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const CSS = readFileSync(join(import.meta.dirname, "..", "src", "shared", "responsive-overlay.css"), "utf8");

it("sizes the sheet to the visible area, with vh as the fallback", () => {
  const body = /\.dc-sheet\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? "";
  const heights = [...body.matchAll(/max-height:\s*([^;]+);/g)].map((match) => match[1]);
  expect(heights).toEqual(["85vh", "85dvh"]);
});

const LAYER = readFileSync(join(import.meta.dirname, "..", "src", "shared", "overlay-layer.css"), "utf8");

it("stacks the sheet by document order on the one shared overlay layer, not a value of its own", () => {
  expect(CSS).not.toMatch(/z-index/);
  expect(LAYER.match(/z-index:\s*(\d+)/g)).toEqual(["z-index: 100000"]);
});

it("keeps scrolling inside the sheet", () => {
  const body = /\.dc-sheet\s*\{([^}]*)\}/.exec(CSS)?.[1] ?? "";
  expect(body).toMatch(/overscroll-behavior:\s*contain/);
});

it("stops the sheet's and popover's entry animation under reduced motion", () => {
  const block = /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n  \}/.exec(CSS)?.[1] ?? "";
  expect(block).toContain(".dc-sheet[data-entering]");
  expect(block).toMatch(/animation:\s*none/);
});

it("draws the sheet's and popover's edge in the system text colour in forced colours", () => {
  const block = /@media \(forced-colors: active\)\s*\{([\s\S]*?)\n  \}\n\n/.exec(CSS)?.[1] ?? "";
  expect(block).toMatch(/\.dc-sheet[\s\S]*border:[^;]*CanvasText/);
  expect(block).toContain(".dc-popover");
});
