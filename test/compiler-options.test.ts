import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
const readme = readFileSync(join(root, "README.md"), "utf8");
const tsconfig = readFileSync(join(root, "tsconfig.json"), "utf8");

// The library ships TypeScript source, so a product's compiler settings apply
// to it. The library compiles under the flags it says it supports.
it("compiles under strict and noUncheckedIndexedAccess", () => {
  expect(tsconfig).toMatch(/"strict":\s*true/);
  expect(tsconfig).toMatch(/"noUncheckedIndexedAccess":\s*true/);
});

it("tells products which flags are supported, and that exactOptionalPropertyTypes is not", () => {
  expect(readme).toMatch(/`strict`/);
  expect(readme).toMatch(/`noUncheckedIndexedAccess`/);
  expect(readme).toMatch(/`exactOptionalPropertyTypes`[^.]*not supported/);
});
