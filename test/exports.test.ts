import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import pkg from "../package.json" with { type: "json" };

const root = resolve(import.meta.dirname, "..");

it("exports every entry point and each resolves to a file", () => {
  const exportsMap: Record<string, string> = pkg.exports;
  for (const key of [".", "./charts", "./views", "./icons", "./base.css"]) {
    expect(pkg.exports).toHaveProperty([key]);
    expect(existsSync(resolve(root, exportsMap[key]!))).toBe(true);
  }
});

it("is private", () => {
  expect(pkg.private).toBe(true);
});

it("package.json contains no email address other than darlesson@gmail.com", () => {
  const emails = JSON.stringify(pkg).match(/[\w.+-]+@[a-z][\w-]*\.[a-z][\w.]*/gi) ?? [];
  for (const email of emails) {
    expect(email).toBe("darlesson@gmail.com");
  }
});
