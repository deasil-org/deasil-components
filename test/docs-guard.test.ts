import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { COLOUR_TOKENS, OTHER_TOKENS, cssName } from "../src/tokens";

const doc = readFileSync(resolve(process.cwd(), "docs/tokens.md"), "utf8");

describe("tokens.md", () => {
  it("documents every token, and nothing that isn't one", () => {
    const mentioned = new Set([...doc.matchAll(/`(--dc-[a-z0-9-]+)`/g)].map((m) => m[1]));
    const expected = new Set([...COLOUR_TOKENS, ...OTHER_TOKENS].map(cssName));
    expect([...mentioned].sort()).toEqual([...expected].sort());
  });

  it("gives each token a job", () => {
    const rows = doc.split("\n").filter((line) => /^\|\s*`--dc-/.test(line));
    expect(rows.length).toBe(COLOUR_TOKENS.length + OTHER_TOKENS.length);
    for (const row of rows) {
      const cells = row.split("|").map((c) => c.trim());
      expect(cells[2], row).toBeTruthy();
    }
  });
});
