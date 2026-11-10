import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { splitForced, withoutComments } from "./forced-css.ts";

// Every colour is a token, set once in a theme. A literal anywhere else is a
// colour that dark mode, the contrast tests and the next theme cannot see.
const ROOT = join(import.meta.dirname, "..");
const LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
// System-colour keywords are not literals: forced colours need them, and only there.
const SYSTEM_COLOUR =
  /\b(?:Canvas|CanvasText|ButtonFace|ButtonText|ButtonBorder|Field|FieldText|Highlight|HighlightText|GrayText|LinkText|VisitedText|ActiveText|Mark|MarkText|SelectedItem|SelectedItemText)\b/;
const SOURCE_COLOUR =
  /(?:fill|stroke|stopColor|color|background(?:Color)?)\s*[=:]\s*["'{]\s*["']?(?:#[0-9a-fA-F]{3,8}|(?:rgba?|hsla?)\()/;

function files(dir: string, pattern: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path, pattern) : pattern.test(name) ? [path] : [];
  });
}

function offending(paths: string[], pattern: RegExp): string[] {
  return paths.flatMap((path) =>
    readFileSync(path, "utf8")
      .split("\n")
      .map((line, i) => [line, i + 1] as const)
      .filter(([line]) => pattern.test(line) && !/^\s*(\/\/|\/?\*)/.test(line))
      .map(([, n]) => `${relative(ROOT, path)}:${n}`),
  );
}

describe("colours", () => {
  it("are written only in the themes among the stylesheets", () => {
    expect(offending(files(join(ROOT, "styles"), /\.css$/), LITERAL)).toEqual([]);
    expect(offending(files(join(ROOT, "src"), /\.css$/), LITERAL)).toEqual([]);
  });

  it("are never written into a component's markup or code", () => {
    const sources = files(join(ROOT, "src"), /\.tsx?$/).filter(
      (path) => !/\.(test|stories)\.tsx?$/.test(path),
    );
    expect(offending(sources, SOURCE_COLOUR)).toEqual([]);
  });

  it("allows system-colour keywords inside a forced-colours block and nowhere else in the stylesheets", () => {
    const outside = [...files(join(ROOT, "src"), /\.css$/), ...files(join(ROOT, "styles"), /\.css$/)].flatMap((path) => {
      const { unforced } = splitForced(withoutComments(readFileSync(path, "utf8")));
      return unforced
        .split(String.fromCharCode(10))
        .map((line, n) => [line, n + 1] as const)
        .filter(([line]) => SYSTEM_COLOUR.test(line) && !/^\s*(\/\/|\/?\*)/.test(line))
        .map(([, n]) => `${relative(ROOT, path)}:${n}`);
    });
    expect(outside).toEqual([]);
    // The literal check lets the keywords through, so it needs no widening.
    expect(LITERAL.test("color: Highlight; border: 1px solid CanvasText; background: Canvas;")).toBe(false);
    expect(SYSTEM_COLOUR.test("color: GrayText;")).toBe(true);
  });

  it("finds a literal colour when one is written", () => {
    const line = ".x { color: rgb(1 2 3); }";
    expect(LITERAL.test(line)).toBe(true);
    expect(SOURCE_COLOUR.test('<path fill="#fff" />')).toBe(true);
  });
});
