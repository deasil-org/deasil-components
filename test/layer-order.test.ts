import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LAYER_ORDER } from "./theme-css.ts";

const SRC = join(import.meta.dirname, "..", "src");

function stylesheets(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? stylesheets(join(dir, entry.name)) : entry.name.endsWith(".css") ? [join(dir, entry.name)] : [],
  );
}

// If a component's CSS reached the page before base.css, the first layer
// statement the browser saw would set the order, and dc.components could end
// up weaker than dc.base. Repeating the order statement at the top of every
// stylesheet makes the order independent of what loads first.
describe("every component stylesheet", () => {
  const files = stylesheets(SRC);
  it("finds the stylesheets", () => expect(files.length).toBeGreaterThan(40));
  it.each(files.map((path) => [path.slice(SRC.length + 1).replaceAll("\\", "/"), path]))(
    "%s starts with the layer order",
    (_name, path) => {
      const css = readFileSync(path!, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").trim();
      expect(css.startsWith(LAYER_ORDER)).toBe(true);
    },
  );
});
