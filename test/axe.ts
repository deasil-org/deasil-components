import axe from "axe-core";
import { expect } from "vitest";

// Runs the real axe engine against rendered output, inside the test suite
// rather than as a later audit: fixing accessibility at the point of
// building costs far less than retrofitting it.
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const results = await axe.run(container, {
    runOnly: {
      type: "tag",
      values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
    },
  });

  // Compared as readable strings, so a failure names the rule and the
  // element instead of just saying "expected 1 to be 0".
  const summary = results.violations.map(
    (violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`,
  );

  expect(summary).toEqual([]);
}
