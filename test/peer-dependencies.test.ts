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
