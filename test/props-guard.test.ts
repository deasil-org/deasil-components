import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    const source = name.endsWith(".tsx") && !name.endsWith(".test.tsx") && !name.endsWith(".stories.tsx");
    return source ? [path] : [];
  });
}

const files = sources(resolve(root, "src")).map((path) => ({
  path: path.replaceAll("\\", "/").slice(root.replaceAll("\\", "/").length + 1),
  text: readFileSync(path, "utf8"),
}));

const quoted = (text: string) => [...text.matchAll(/"([^"]+)"/g)].map((m) => m[1]!);

// `export type ButtonTone = "accent" | ...;` so a prop typed with the alias can be resolved.
const aliases = new Map<string, string[]>();
for (const { text } of files) {
  for (const m of text.matchAll(/export type (\w+) =\s*((?:"[^"]+"\s*\|?\s*)+);/g)) aliases.set(m[1]!, quoted(m[2]!));
}

type Found = { name: "variant" | "tone" | "size"; values: string[]; file: string };

function found(): Found[] {
  const out: Found[] = [];
  for (const { path, text } of files) {
    for (const m of text.matchAll(/^\s*(variant|tone|size)\??:\s*([^;\n]+);/gm)) {
      const type = m[2]!.trim();
      const values = type.includes('"') ? quoted(type) : (aliases.get(type) ?? []);
      if (values.length > 0) out.push({ name: m[1] as Found["name"], values, file: path });
    }
  }
  return out;
}

const props = readFileSync(resolve(root, "docs/props.md"), "utf8");

/** The values in the first column of the table under a heading. */
function tableUnder(heading: string): string[] {
  const start = props.indexOf(`\n## ${heading}\n`);
  expect(start, `props.md has a "## ${heading}" section`).toBeGreaterThanOrEqual(0);
  const rest = props.slice(start + 1).split("\n").slice(1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  const section = (end === -1 ? rest : rest.slice(0, end)).join("\n");
  return [...section.matchAll(/^\|\s*`([^`]+)`\s*\|/gm)].map((m) => m[1]!);
}

const CONTROL_SIZES = ["sm", "md", "lg"];
const SCALE_FILES = ["src/typography/heading.tsx", "src/typography/text.tsx"];

describe("props.md", () => {
  const all = found();
  const valuesOf = (name: Found["name"]) => [...new Set(all.filter((f) => f.name === name).flatMap((f) => f.values))];

  it("finds the props it guards", () => {
    expect(valuesOf("variant").length).toBeGreaterThan(0);
    expect(valuesOf("tone").length).toBeGreaterThan(0);
    expect(valuesOf("size").length).toBeGreaterThan(0);
  });

  it("documents every variant, and nothing that is not one", () => {
    expect(tableUnder("variant").sort()).toEqual(valuesOf("variant").sort());
  });

  it("documents every tone, and nothing that is not one", () => {
    expect(tableUnder("tone").sort()).toEqual(valuesOf("tone").sort());
  });

  it("documents every control size, and every type-scale step, and nothing else", () => {
    const controls = all.filter((f) => f.name === "size" && !SCALE_FILES.includes(f.file));
    expect([...new Set(controls.flatMap((f) => f.values))].sort()).toEqual([...CONTROL_SIZES].sort());
    expect(tableUnder("size").sort()).toEqual([...CONTROL_SIZES].sort());

    const steps = all.filter((f) => f.name === "size" && SCALE_FILES.includes(f.file)).flatMap((f) => f.values);
    expect(tableUnder("type-scale step").sort()).toEqual([...new Set(steps)].sort());
  });

  it("allows type-scale steps only on Heading and Text", () => {
    const steps = new Set(tableUnder("type-scale step").filter((v) => !CONTROL_SIZES.includes(v)));
    for (const f of all.filter((f) => f.name === "size" && !SCALE_FILES.includes(f.file))) {
      for (const value of f.values) expect(steps.has(value), `${f.file} uses the step "${value}"`).toBe(false);
    }
  });
});
