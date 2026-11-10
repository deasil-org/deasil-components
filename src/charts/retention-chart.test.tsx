import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { useStrings } from "../i18n/index.ts";
import { compositeOver, contrastRatio } from "../colour.ts";
import { theme as analyticstrend } from "../../themes/analyticstrend.ts";
import { theme as joy } from "../../themes/joy.ts";
import { theme as tailwind } from "../../themes/tailwind.ts";
import { cohortGrid, RetentionChart, retentionLines, type Cohort } from "./retention-chart.tsx";

const CSS = readFileSync(join(import.meta.dirname, "retention.css"), "utf8");

const wrapper = (locale: string) => ({ children }: { children: ReactNode }) => <I18nProvider locale={locale}>{children}</I18nProvider>;
const EN = { t: renderHook(() => useStrings(), { wrapper: wrapper("en") }).result.current, locale: "en" };
const draw = (ui: ReactElement, locale = "en") => render(<I18nProvider locale={locale}>{ui}</I18nProvider>);

// Seven weekly cohorts, the oldest first; each has come back for as many
// weeks as it is old, with one gap where nobody was counted.
const WEEKS = ["2026-07-27", "2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24", "2026-08-31", "2026-09-07"];
const COHORTS: Cohort[] = WEEKS.flatMap((week, n) => [
  { week, offset: 0, count: 40 },
  ...Array.from({ length: WEEKS.length - 1 - n }, (_, i) => ({ week, offset: i + 1, count: 20 - i * 2 })).filter(
    (row) => !(week === "2026-08-24" && row.offset === 1),
  ),
]);

const chart = (cohorts = COHORTS) => <RetentionChart title="Weekly cohorts" cohorts={cohorts} />;

// A source sends no row for a week nobody came back in, so a missing week is
// either "nobody came back" or "not reached yet". Given today, the grid tells
// them apart: a week that has begun reads 0%, one still to come stays missing.
describe("cohortGrid, given today", () => {
  const cohorts: Cohort[] = [
    { week: "2026-08-24", offset: 0, count: 10 },
    { week: "2026-08-24", offset: 2, count: 3 },
    { week: "2026-09-07", offset: 0, count: 5 },
  ];
  const now = new Date("2026-09-10T12:00:00Z");

  it("reads a week the cohort has reached but nobody came back in as 0%", () => {
    expect(cohortGrid(cohorts, now).cell("2026-08-24", 1)).toEqual({ count: 0, cohortSize: 10, share: 0, percent: 0 });
  });

  it("keeps a week the cohort has not reached missing", () => {
    // The week of September 7's week 1 begins on 14 September.
    expect(cohortGrid(cohorts, now).cell("2026-09-07", 1)).toBeNull();
  });

  it("counts a week as reached from its first day", () => {
    expect(cohortGrid(cohorts, new Date("2026-09-14T00:00:00Z")).cell("2026-09-07", 1)).toEqual({ count: 0, cohortSize: 5, share: 0, percent: 0 });
  });

  it("draws a reached week with nobody back as a point at 0%, not a gap", () => {
    const { lines } = retentionLines(cohorts, EN.t, EN.locale, now);
    const old = lines.find((line) => line.value === "2026-08-24")!;
    expect(old.points[0]).toEqual({ count: 0, cohortSize: 10, share: 0, percent: 0 });
  });
});

describe("cohortGrid", () => {
  it("reads each cell against its cohort's week-0 size and keeps a missing cell missing", () => {
    const grid = cohortGrid([
      { week: "2026-08-31", offset: 0, count: 4 },
      { week: "2026-08-31", offset: 1, count: 3 },
      { week: "2026-09-07", offset: 0, count: 2 },
    ]);
    expect(grid.cell("2026-08-31", 1)).toEqual({ count: 3, cohortSize: 4, share: 0.75, percent: 75 });
    expect(grid.cell("2026-09-07", 1)).toBeNull();
  });

  it("gives a cohort with no week-0 row a share of 0, not NaN", () => {
    expect(cohortGrid([{ week: "2026-08-31", offset: 1, count: 3 }]).cell("2026-08-31", 1)).toEqual({ count: 3, cohortSize: 0, share: 0, percent: 0 });
  });
});

describe("retentionLines", () => {
  it("draws the five most recent cohorts that have a later week, from week 1", () => {
    const { lines, offsets, total } = retentionLines(COHORTS, EN.t, EN.locale);
    // The newest cohort has only its week 0, which is 100% by definition.
    expect(lines.map((line) => line.value)).toEqual(["2026-08-03", "2026-08-10", "2026-08-17", "2026-08-24", "2026-08-31"]);
    expect(offsets).toEqual([1, 2, 3, 4, 5]);
    expect(total).toBe(7);
    // A week with no row stays a gap rather than a zero, as in the table.
    expect(lines[3]!.points[0]).toBeNull();
  });
});

describe("RetentionChart", () => {
  it("draws a line per cohort in the fixed colour order, named in a legend", () => {
    const { container } = draw(chart());
    const lines = [...container.querySelectorAll("path.dc-chart-line")] as SVGPathElement[];
    expect(lines.map((path) => path.style.stroke)).toEqual([1, 2, 3, 4, 5].map((n) => `var(--dc-color-chart-${n})`));
    expect(lines.map((path) => path.getAttribute("data-series"))).toEqual(["1", "2", "3", "4", "5"]);
    const legend = screen.getByRole("list", { name: "Weekly cohorts legend" });
    expect(within(legend).getAllByRole("button").map((button) => button.textContent)).toEqual([
      "Week of Aug 3, 2026",
      "Week of Aug 10, 2026",
      "Week of Aug 17, 2026",
      "Week of Aug 24, 2026",
      "Week of Aug 31, 2026",
    ]);
  });

  it("labels the weeks since the start and the share on its axes", () => {
    const { container } = draw(chart());
    expect(screen.getByText("Weeks since the cohort began")).toBeInTheDocument();
    expect([...container.querySelectorAll(".dc-retention-x-ticks li")].map((li) => li.textContent)).toEqual(["1", "2", "3", "4", "5"]);
    expect([...container.querySelectorAll(".dc-chart-y-labels li")].map((li) => li.textContent)).toEqual(["50%", "25%", "0%"]);
  });

  it("takes the axis title from a prop", () => {
    draw(<RetentionChart title="C" cohorts={COHORTS} axisTitle="Weeks since signup" />);
    expect(screen.getByText("Weeks since signup")).toBeInTheDocument();
  });

  it("says how many cohorts the table has beyond the ones drawn", () => {
    draw(chart());
    expect(screen.getByText("The 5 most recent cohorts with a week back are drawn; the table has all 7.")).toBeInTheDocument();
  });

  it("says nothing about the table when every cohort is drawn", () => {
    draw(chart(COHORTS.filter((row) => row.week >= "2026-08-17" && row.week <= "2026-08-31")));
    expect(screen.queryByText(/most recent/)).toBeNull();
  });

  it("describes the drawing for a screen reader", () => {
    draw(chart());
    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      expect.stringMatching(/^Share of each cohort back in each week after its first\. Week of Aug 31, 2026: 50% back in week 1\./),
    );
  });

  it("names every cohort's share at the week under the arrow keys", () => {
    draw(chart());
    act(() => screen.getByRole("img").focus());
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" });
    expect(screen.getByRole("status").textContent).toMatch(/Week 2 after the cohort began: .*Week of Aug 3, 2026 45% \(18 of 40\)/);
  });

  it("is written in the page's language, its shares as the language writes them", () => {
    // French puts a narrow no-break space before %, which Intl writes.
    const spaced = (text: string | null | undefined) => (text ?? "").replace(/\s/gu, " ");
    const { container } = draw(<RetentionChart title="Cohortes" cohorts={COHORTS} />, "fr");
    expect([...container.querySelectorAll(".dc-chart-y-labels li")].map((li) => spaced(li.textContent))).toEqual(["50 %", "25 %", "0 %"]);
    expect(screen.getByRole("list", { name: "Légende : Cohortes" })).toBeInTheDocument();
    expect(screen.getByText("Les 5 cohortes les plus récentes ayant une semaine de retour sont tracées ; le tableau les contient toutes (7).")).toBeInTheDocument();
    expect(spaced(screen.getByRole("img").getAttribute("aria-label"))).toMatch(
      /^Part de chaque cohorte revenue chaque semaine après la première\. .*: 50 % revenus la semaine 1, /,
    );
    act(() => screen.getByRole("img").focus());
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" });
    expect(spaced(screen.getByRole("status").textContent)).toMatch(/Semaine 2 après le début de la cohorte : .* 45 % \(18 sur 40\)/);
  });

  it("hides a cohort from its legend, keeping colours with their cohorts, but never the last one shown", async () => {
    const { container } = draw(chart());
    await userEvent.click(screen.getByRole("button", { name: "Week of Aug 3, 2026" }));
    const lines = container.querySelectorAll("path.dc-chart-line");
    expect(lines).toHaveLength(4);
    expect((lines[0] as SVGPathElement).style.stroke).toBe("var(--dc-color-chart-2)");
  });

  it("says nobody has come back yet rather than drawing empty axes", () => {
    draw(chart([{ week: "2026-09-07", offset: 0, count: 2 }]));
    expect(screen.getByText("No cohort has a later week to draw yet")).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("shows the states of the frame", () => {
    draw(<RetentionChart title="C" cohorts={[]} status="error" onRetry={() => {}} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = draw(chart());
    await expectNoAxeViolations(container);
  });
});

describe("RetentionChart's table", () => {
  async function table(cohorts = COHORTS, now?: Date, locale = "en") {
    const view = draw(<RetentionChart title="Weekly cohorts" cohorts={cohorts} now={now} />, locale);
    await userEvent.click(screen.getByRole("button", { name: /as a table|Tabelle/ }));
    return view;
  }

  it("has every cohort, drawn or not, and a column for week 0 onward", async () => {
    await table();
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getAllByRole("rowheader")).toHaveLength(7);
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual([
      "Cohort",
      "Week 0",
      "Week 1",
      "Week 2",
      "Week 3",
      "Week 4",
      "Week 5",
      "Week 6",
    ]);
  });

  // Shading is only a background, which forced colours drop, so the figure is text.
  it("prints every figure as text in its cell, whatever its shade", async () => {
    const { container } = await table();
    const cells = [...container.querySelectorAll("td[data-step]")];
    expect(cells.length).toBeGreaterThan(0);
    for (const cell of cells) expect(cell.textContent).toMatch(/^\d+%\d+ of \d+$/);
    const first = screen.getAllByRole("row")[1]!;
    expect(within(first).getAllByRole("cell")[0]!.textContent).toBe("100%40 of 40");
  });

  it("shades from the share in quarter steps, with none for nobody back", async () => {
    const { container } = await table([
      { week: "2026-08-03", offset: 0, count: 100 },
      { week: "2026-08-03", offset: 1, count: 10 },
      { week: "2026-08-03", offset: 2, count: 50 },
      { week: "2026-08-03", offset: 3, count: 0 },
    ]);
    const step = (text: string) =>
      [...container.querySelectorAll("td[data-step]")].find((cell) => cell.textContent?.startsWith(text))?.getAttribute("data-step");
    expect(["100%", "50%", "10%", "0%"].map(step)).toEqual(["4", "2", "1", "0"]);
  });

  it("marks a week not reached yet as a dash with words, not 0%", async () => {
    await table(COHORTS, new Date("2026-09-10T12:00:00Z"));
    const newest = screen.getAllByRole("row").at(-1)!;
    const cells = within(newest).getAllByRole("cell");
    expect(cells[0]!.textContent).toBe("100%40 of 40");
    expect(cells[1]!.textContent).toBe("—Not reached yet");
    expect(cells[1]!.hasAttribute("data-step")).toBe(false);
  });

  it("is written in the page's language", async () => {
    await table(COHORTS, undefined, "de");
    expect(screen.getAllByRole("columnheader")[1]!.textContent).toBe("Woche 0");
    expect(screen.getAllByRole("columnheader")[0]!.textContent).toBe("Kohorte");
  });

  it("has no accessibility violations", async () => {
    const { container } = await table();
    await expectNoAxeViolations(container);
  });
});

describe("retentionLines", () => {
  it("returns the grid it read, so a chart builds it once", () => {
    const { grid } = retentionLines(COHORTS, EN.t, EN.locale);
    expect(grid.weeks).toHaveLength(7);
    expect(grid.cell("2026-08-03", 1)).toMatchObject({ count: 20 });
  });
});

describe("retention.css", () => {
  it("shades cells from a token, in steps, never a colour of its own", () => {
    expect(CSS).toMatch(/\[data-step="4"\][^{]*\{[^}]*color-mix\([^)]*var\(--dc-color-accent\)/);
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
  });

  it("gives every shaded cell an edge under forced colours, since its background is dropped", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/td\[data-step\][^{]*\{[^}]*border[^;]*CanvasText/);
  });
});

// color-mix(in srgb, accent N%, transparent) is the accent at alpha N%, so
// flattening it over the surface the table sits on gives the cell exactly.
describe("shaded retention cells", () => {
  const MIX = { 1: 0.08, 2: 0.16, 3: 0.24, 4: 0.32 };
  const css = CSS.replace(/\s+/g, " ");
  it("uses the percentages this test assumes", () => {
    for (const [step, alpha] of Object.entries(MIX)) {
      expect(css).toContain(`[data-step="${step}"] { background: color-mix(in srgb, var(--dc-color-accent) ${alpha * 100}%, transparent)`);
    }
  });

  it("writes a shaded cell's count in the text colour, since the muted one fails on some shades", () => {
    expect(css).toMatch(/td\[data-step\]:not\(\[data-step="0"\]\) \.dc-retention-count \{ color: var\(--dc-color-text\)/);
  });

  it.each([analyticstrend, joy, tailwind].flatMap((theme) => (["light", "dark"] as const).map((mode) => [theme.name, mode, theme[mode]] as const)))(
    "keeps the figure and its count, both in the text colour, at 4.5:1 or more on every shade in %s %s",
    (_name, _mode, colours) => {
      const accent = colours.accent;
      const toRgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)).join(" ");
      for (const alpha of Object.values(MIX)) {
        const cell = compositeOver(`rgb(${toRgb(accent)} / ${alpha})`, colours["surface-raised"]);
        expect(contrastRatio(colours.text, cell)).toBeGreaterThanOrEqual(4.5);
      }
      // Unshaded cells (step 0) keep the muted count on the bare surface.
      expect(contrastRatio(colours["text-muted"], colours["surface-raised"])).toBeGreaterThanOrEqual(4.5);
    },
  );
});
