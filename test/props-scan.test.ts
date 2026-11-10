import { describe, expect, it } from "vitest";
import { collectAliases, findProps } from "./props-scan.ts";

const scan = (...sources: string[]) => {
  const aliases = collectAliases(sources);
  return sources.flatMap((source) => findProps(source, aliases));
};

describe("props scan", () => {
  it("reads an inline union on one line", () => {
    expect(scan('interface P {\n  tone?: "a" | "b";\n}')).toEqual([{ name: "tone", values: ["a", "b"] }]);
  });

  it("reads a union with a leading pipe, over several lines", () => {
    const source = 'interface P {\n  variant?:\n    | "solid"\n    | "soft"\n    | "plain";\n}';
    expect(scan(source)).toEqual([{ name: "variant", values: ["solid", "soft", "plain"] }]);
  });

  it("resolves an exported alias, a plain alias, and an alias with a leading pipe", () => {
    const source = [
      'export type A = "x" | "y";',
      'type B = "p" | "q";',
      'export type C =\n  | "m"\n  | "n";',
      "interface P {\n  tone?: A;\n  size?: B;\n  variant?: C;\n}",
    ].join("\n");
    expect(scan(source)).toEqual([
      { name: "tone", values: ["x", "y"] },
      { name: "size", values: ["p", "q"] },
      { name: "variant", values: ["m", "n"] },
    ]);
  });

  it("resolves an alias declared in another file, including a .ts one", () => {
    expect(scan('export type T = "a" | "b";', "interface P { tone?: T }")).toEqual([{ name: "tone", values: ["a", "b"] }]);
  });

  it("drops undefined", () => {
    expect(scan('type T = "a" | "b";\ninterface P {\n  tone?: T | undefined;\n}')).toEqual([{ name: "tone", values: ["a", "b"] }]);
  });

  it("reads inline object types, ending in a comma or a brace", () => {
    expect(scan('const f = (p: { tone?: "a" | "b", size: "sm" | "lg" }) => p;')).toEqual([
      { name: "tone", values: ["a", "b"] },
      { name: "size", values: ["sm", "lg"] },
    ]);
  });

  it("reads an alias that is built from another alias", () => {
    expect(scan('type A = "a" | "b";\ntype B = A | "c";\ninterface P {\n  tone: B;\n}')).toEqual([{ name: "tone", values: ["a", "b", "c"] }]);
  });

  it("lets size be a number", () => {
    expect(scan("interface P {\n  size: number;\n}")).toEqual([]);
  });

  it("leaves values in object literals alone", () => {
    expect(scan("const row = { size: cell.size, tone: pick(x), variant: variant };")).toEqual([]);
  });

  it("throws when a prop resolves to no values", () => {
    expect(() => scan("interface P {\n  tone?: Mystery;\n}")).toThrow(/tone/);
    expect(() => scan("interface P {\n  size?: Array<string>;\n}")).toThrow(/size/);
  });
});
