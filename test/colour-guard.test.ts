import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Every colour is a token, set once in a theme. A literal anywhere else is a
// colour that dark mode, the contrast tests and the next theme cannot see.
const ROOT = join(import.meta.dirname, "..");
const LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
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

  it("finds a literal colour when one is written", () => {
    const line = ".x { color: rgb(1 2 3); }";
    expect(LITERAL.test(line)).toBe(true);
    expect(SOURCE_COLOUR.test('<path fill="#fff" />')).toBe(true);
  });
});
