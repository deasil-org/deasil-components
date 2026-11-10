import { readFileSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

/** Every value export (not a type) of an entry file, following `export *`. */
function valueExports(file: string): string[] {
  const text = readFileSync(file, "utf8");
  const names: string[] = [];
  for (const m of text.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of m[1]!.split(",")) {
      const item = part.trim();
      if (item && !item.startsWith("type ")) names.push(item.split(/\s+as\s+/).pop()!);
    }
  }
  for (const m of text.matchAll(/export \* from "([^"]+)"/g)) names.push(...valueExports(join(dirname(file), m[1]!)));
  return names;
}

const pages = [
  ...readdirSync(resolve(root, "docs/components")).map((name) => join(root, "docs/components", name)),
  ...readdirSync(resolve(root, "docs")).filter((name) => name.endsWith(".md")).map((name) => join(root, "docs", name)),
].map((path) => readFileSync(path, "utf8"));

/** What a page sets apart as code or as a name: headings, code blocks and inline code. Prose does not count. */
function namedIn(markdown: string): string {
  const parts: string[] = [];
  let inBlock = false;
  for (const line of markdown.split("\n")) {
    if (line.startsWith("```")) inBlock = !inBlock;
    else if (inBlock || line.startsWith("#")) parts.push(line);
    else parts.push(...[...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]!));
  }
  return parts.join("\n");
}

const docs = pages.map(namedIn).join("\n");

describe("the documentation covers every public export", () => {
  const entries = ["src/index.ts", "src/charts/index.ts", "src/views/index.ts", "src/icons/index.ts"];
  for (const entry of entries) {
    it(`${entry}: each exported name appears in a heading or code of a docs page`, () => {
      const words = new Set(docs.split(/[^A-Za-z0-9_$]+/));
      const missing = valueExports(resolve(root, entry)).filter((name) => !words.has(name));
      expect(missing).toEqual([]);
    });
  }

  it("lists every page in docs/README.md", () => {
    const index = readFileSync(resolve(root, "docs/README.md"), "utf8");
    const pages = [
      ...readdirSync(resolve(root, "docs/components")).map((name) => `components/${name}`),
      ...readdirSync(resolve(root, "docs")).filter((name) => name.endsWith(".md") && name !== "README.md"),
    ];
    expect(pages.filter((page) => !index.includes(`](${page})`))).toEqual([]);
  });
});
