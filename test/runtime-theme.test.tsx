import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { THEME_NAMES, applyTheme } from "../.storybook/themes.ts";
import * as charts from "../src/charts/index.ts";
import { seriesColour } from "../src/charts/index.ts";

/**
 * Switching `data-theme` on `<html>` must recolour a chart without a render, so
 * no colour may be resolved in JavaScript: every paint in the markup is a token
 * reference. Each chart exported from `src/charts` has an entry here, drawn with
 * content; the guard below fails when one is missing.
 */
export const CHART_FIXTURES: Record<string, () => ReactElement> = {
  ChartFrame: () => (
    <charts.ChartFrame title="Visitors" status="partial" table={<table><tbody><tr><td>1</td></tr></tbody></table>}>
      <svg viewBox="0 0 100 20" aria-hidden="true">
        <path d="M0 10L100 5" fill="none" style={{ stroke: seriesColour(0) }} />
        <path d="M0 15L100 12" fill="none" stroke={seriesColour(7)} />
        <rect width="10" height="10" fill={seriesColour(1)} />
      </svg>
    </charts.ChartFrame>
  ),
  Sparkline: () => (
    <>
      <charts.Sparkline points={[1, 4, 2, 6]} />
      <charts.Sparkline points={[3, 1]} series={3} aria-label="Falling" />
    </>
  ),
  StatTile: () => (
    <charts.StatTile label="Visitors" value={1234} delta={0.12} deltaLabel="vs last week" sparkline={<charts.Sparkline points={[1, 2, 3]} />} />
  ),
};

const LITERAL = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\(/;
const PAINT = ["fill", "stroke", "style", "stop-color", "color"];

/** Every paint in the markup that is not a plain keyword, a var of a token, or a system colour. */
function paintProblems(root: Element): string[] {
  const problems: string[] = [];
  for (const element of [root, ...root.querySelectorAll("*")]) {
    for (const name of PAINT) {
      const value = element.getAttribute(name);
      if (value === null) continue;
      const where = `<${element.tagName.toLowerCase()} ${name}="${value}">`;
      if (LITERAL.test(value)) problems.push(where);
      for (const [, token] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        if (!token!.startsWith("--dc-color-")) problems.push(where);
      }
    }
  }
  return problems;
}

describe("chart fixtures", () => {
  it("cover every chart exported from src/charts", () => {
    const exported = Object.entries(charts)
      .filter(([name, value]) => /^[A-Z]/.test(name) && typeof value === "function")
      .map(([name]) => name);
    const missing = exported.filter((name) => !(name in CHART_FIXTURES));
    expect(missing, `add a CHART_FIXTURES entry for: ${missing.join(", ")}`).toEqual([]);
    expect(Object.keys(CHART_FIXTURES).filter((name) => !exported.includes(name))).toEqual([]);
  });
});

describe("charts at runtime", () => {
  describe.each(THEME_NAMES)("%s theme", (theme) => {
    describe.each(["light", "dark"])("%s mode", (mode) => {
      it.each(Object.entries(CHART_FIXTURES))("%s paints only with tokens", (_name, fixture) => {
        applyTheme(theme);
        document.documentElement.dataset.theme = mode;
        const { container } = render(fixture());
        expect(paintProblems(container)).toEqual([]);
        delete document.documentElement.dataset.theme;
      });
    });
  });

  it.each(Object.entries(CHART_FIXTURES))("%s is not redrawn when the mode changes", (_name, fixture) => {
    const { container } = render(fixture());
    const before = container.innerHTML;
    for (const mode of ["dark", "light", "dark"]) document.documentElement.dataset.theme = mode;
    expect(container.innerHTML).toBe(before);
    delete document.documentElement.dataset.theme;
  });

  it("finds a literal colour when one is written", () => {
    const { container } = render(
      <svg>
        <path fill="#fff" stroke="rgb(1 2 3)" style={{ stroke: "var(--brand)" }} />
      </svg>,
    );
    expect(paintProblems(container).length).toBe(3);
  });
});
