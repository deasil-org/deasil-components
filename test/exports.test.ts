import { existsSync, readFileSync } from "node:fs";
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

// Installed from git, pinned to a tag, so never published to npm by mistake.
it("is not published to npm", () => {
  expect(pkg.private).toBe(true);
});

it("is released under the MIT licence, in package.json and in LICENSE", () => {
  expect(pkg.license).toBe("MIT");
  const licence = readFileSync(resolve(root, "LICENSE"), "utf8");
  expect(licence).toMatch(/^MIT License\n\nCopyright \(c\) 2026 Deasil\n/);
  expect(licence).toContain("Permission is hereby granted, free of charge");
});

it("package.json contains no email address", () => {
  expect(JSON.stringify(pkg)).not.toMatch(/[\w.+-]+@[a-z][\w-]*\.[a-z]/i);
});
