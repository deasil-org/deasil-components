import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const read = (path: string) => JSON.parse(readFileSync(join(import.meta.dirname, "..", path), "utf8"));
const pkg = read("package.json");
const aria = read("node_modules/react-aria-components/package.json");

// CalendarDate carries a private brand, so two installed copies make
// TypeScript reject a product's values. The product owns the one copy, and
// the library asks for the range React Aria Components itself uses.
it("asks the product for @internationalized/date, in React Aria Components' range", () => {
  expect(pkg.peerDependencies["@internationalized/date"]).toBe(aria.dependencies["@internationalized/date"]);
  expect(pkg.dependencies["@internationalized/date"]).toBeUndefined();
});

// From 1.22 a Meter's role is "meter" alone. Earlier versions wrote
// "meter progressbar", which axe 4.13 and later reject as allowing no value
// attributes, so a product on 1.21 failed its own checks.
it("asks for React Aria Components 1.22.1 or later", () => {
  expect(pkg.peerDependencies["react-aria-components"]).toBe("^1.22.1");
  // Developed against one exact version, as every dependency is, within that range.
  const [major, minor, patch] = pkg.devDependencies["react-aria-components"].split(".").map(Number);
  expect(pkg.devDependencies["react-aria-components"]).toMatch(/^\d+\.\d+\.\d+$/);
  expect(major === 1 && (minor > 22 || (minor === 22 && patch >= 1))).toBe(true);
});
