import axe from "axe-core";
import { expect } from "vitest";

// Runs the real axe engine against rendered output, inside the test suite
// rather than as a later audit: fixing accessibility at the point of
// building costs far less than retrofitting it.
// Best-practice rules that catch structure a WCAG tag misses: a second banner
// (a <header> passed into a slot) or an unnamed twin landmark, and a skipped
// heading level. Enabled by id rather than by the whole best-practice tag,
// whose page-level rules (a page needs one h1 and one main, content sits in a
// landmark) cannot hold for a component rendered alone.
const STRUCTURE_RULES = [
  "landmark-no-duplicate-banner",
  "landmark-no-duplicate-contentinfo",
  "landmark-no-duplicate-main",
  "landmark-unique",
  "heading-order",
];

export async function axeViolations(container: Element, except: string[] = []): Promise<string[]> {
  const results = await axe.run(container, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    },
    rules: Object.fromEntries(STRUCTURE_RULES.map((id) => [id, { enabled: !except.includes(id) }])),
  });

  // Readable strings, so a failure names the rule and the element instead of
  // just saying "expected 1 to be 0".
  return results.violations.map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`);
}

/** `except` names structure rules to leave out, for a component whose layout is chosen by CSS that jsdom does not apply. */
export async function expectNoAxeViolations(container: Element, except: string[] = []): Promise<void> {
  expect(await axeViolations(container, except)).toEqual([]);
}
