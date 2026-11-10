import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const SELF = join("test", "content-guard.test.ts");
const SKIP = new Set(["node_modules", "storybook-static", "test-results", "artifacts", ".git"]);

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (SKIP.has(entry.name)) return [];
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return files(path);
    return /\.(tsx?|css|md|json|ya?ml|mjs)$/.test(entry.name) ? [path] : [];
  });
}

// The library names no product but Joy UI and Tailwind CSS, and only to describe those themes.
// Sample data uses neutral words ("Search", "Newsletter", "Direct"). The product the library was
// first written for is always spelled out, never shortened.
const FORBIDDEN: [string, RegExp][] = [
  ["a search engine or social network as sample data", /\b(google|bing|pinterest|duckduckgo|yahoo|facebook|twitter)\b/i],
  ["a chat product as an id", /\bslack\b/i],
  ["MUI's package scope", /@mui\b|\bMUI\b/],
  ["the shorthand \"AT\" for the first product", /\bAT(?:'s)?\b/],
];

it.each(FORBIDDEN)("no file contains %s", (_what, pattern) => {
  const found = files(ROOT)
    .filter((path) => relative(ROOT, path) !== SELF && !path.endsWith("pnpm-lock.yaml"))
    .flatMap((path) =>
      readFileSync(path, "utf8")
        .split("\n")
        .flatMap((line, index) => (pattern.test(line) ? [`${relative(ROOT, path)}:${index + 1}: ${line.trim()}`] : [])),
    );
  expect(found).toEqual([]);
});
