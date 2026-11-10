import { render } from "@testing-library/react";
import { forwardRef, memo, type ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { THEME_NAMES, applyTheme } from "../.storybook/themes.ts";
import * as charts from "../src/charts/index.ts";
import { squares } from "../src/charts/choropleth-fixture.ts";
import { seriesColour } from "../src/charts/index.ts";

/**
 * Switching `data-theme` on `<html>` must recolour a chart without a render, so
 * no colour may be resolved in JavaScript: every paint in the markup is a token
 * reference. Each chart exported from `src/charts` has an entry here, drawn with
 * content; the guard below fails when one is missing.
 */
const LINES = ["A", "B", "C", "D", "E"].map((label, n) => ({
  value: label,
  label,
  points: [1, 2, 3].map((value, i) => ({ label: `2026-09-0${i + 1}`, value: value + n })),
}));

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
  BarList: () => (
    <charts.BarList
      title="Sources"
      labelHeading="Source"
      valueHeading="Visitors"
      total={100}
      rows={[{ label: "Search", value: 60 }, { label: "Direct", value: 30 }]}
    />
  ),
  ReportTable: () => (
    <charts.ReportTable
      caption="Countries"
      nameHeading="Country"
      valueHeading="Visitors"
      denominator={100}
      previousTitle="previous 30 days"
      rows={[{ value: "ca", label: "Canada", count: 60, previous: 40, series: 1 }]}
    />
  ),
  LineChart: () => (
    <charts.LineChart
      title="Visitors"
      status="partial"
      points={[
        { label: "2026-09-01", value: 3 },
        { label: "2026-09-02", value: null },
        { label: "2026-09-03", value: 5 },
        { label: "2026-09-04", value: 4, partial: true },
      ]}
    />
  ),
  MultiLineChart: () => (
    <charts.MultiLineChart
      title="Visitors by country"
      series={{ bucket: "day", lines: LINES.slice(0, 5) }}
      other={{ label: "Other", points: LINES[0]!.points }}
    />
  ),
  RetentionChart: () => (
    <charts.RetentionChart
      title="Weekly cohorts"
      cohorts={[
        { week: "2026-08-03", offset: 0, count: 40 },
        { week: "2026-08-03", offset: 1, count: 20 },
        { week: "2026-08-10", offset: 0, count: 30 },
        { week: "2026-08-10", offset: 1, count: 9 },
      ]}
    />
  ),
  Choropleth: () => <charts.Choropleth title="Sales by region" geography={squares()} values={{ AA: 100, BB: 10, CC: 40 }} />,
  Sankey: () => (
    <charts.Sankey
      title="Paths"
      nodeHref={(column, step) => `#${column}-${step}`}
      flow={{
        total: 100,
        columns: [
          { index: 1, total: 100, steps: [{ step: "/", value: 100, chosen: true }], other: 0, ended: 20 },
          { index: 2, total: 80, steps: [{ step: "/pricing", value: 70, chosen: false }], other: 10, ended: 0 },
        ],
        moves: [
          { from: { column: 1, step: "/" }, to: { column: 2, step: "/pricing" }, value: 70 },
          { from: { column: 1, step: "/" }, to: { column: 2, step: null }, value: 10 },
        ],
      }}
    />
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

/** Every paint in the markup that is a literal colour, or a var outside the library's --dc- tokens. */
function paintProblems(root: Element): string[] {
  const problems: string[] = [];
  for (const element of [root, ...root.querySelectorAll("*")]) {
    for (const name of PAINT) {
      const value = element.getAttribute(name);
      if (value === null) continue;
      const where = `<${element.tagName.toLowerCase()} ${name}="${value}">`;
      if (LITERAL.test(value)) problems.push(where);
      for (const [, token] of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
        if (!token!.startsWith("--dc-")) problems.push(where);
      }
    }
  }
  return problems;
}

/** Capitalised exports that are functions, or memo and forwardRef objects. */
function exportedComponents(module: Record<string, unknown>): string[] {
  return Object.entries(module)
    .filter(([name, value]) => /^[A-Z]/.test(name) && (typeof value === "function" || (typeof value === "object" && value !== null && "$$typeof" in value)))
    .map(([name]) => name);
}

describe("chart fixtures", () => {
  it("counts memo and forwardRef components as charts, and leaves helpers out", () => {
    const names = exportedComponents({ Plain: () => null, Memoed: memo(() => null), Forwarded: forwardRef(() => null), helper: () => null, LIMIT: 5 });
    expect(names).toEqual(["Plain", "Memoed", "Forwarded"]);
  });

  it("cover every chart exported from src/charts", () => {
    const exported = exportedComponents(charts);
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

  it("allows any --dc- token in a style, and rejects other vars and colour functions", () => {
    const { container } = render(
      <svg>
        <text style={{ fontSize: "var(--dc-text-xs)", fill: "var(--dc-color-text)" }} />
        <text style={{ fill: "var(--other)" }} />
        <text style={{ fill: "hsl(1 2% 3%)" }} />
      </svg>,
    );
    expect(paintProblems(container)).toHaveLength(2);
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
