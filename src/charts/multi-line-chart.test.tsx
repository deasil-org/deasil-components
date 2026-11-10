import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { MultiLineChart } from "./multi-line-chart.tsx";
import type { MultiSeries } from "./multi-line-chart.tsx";

const day = (i: number) => `2026-09-${String(i + 1).padStart(2, "0")}`;
function series(lines: [string, (number | null)[]][], bucket: MultiSeries["bucket"] = "day"): MultiSeries {
  return {
    bucket,
    lines: lines.map(([label, values]) => ({
      value: label.toLowerCase(),
      label,
      points: values.map((value, i) => ({ label: day(i), value })),
    })),
  };
}

const FIVE = series([
  ["United States", [9, 10, 12]],
  ["Canada", [4, 5, 6]],
  ["Brazil", [1, 2, 3]],
  ["Germany", [2, 2, 2]],
  ["France", [0, 1, 1]],
]);

const visitors = (value: number) => `${value} visitors`;
const draw = (ui: ReactElement, locale = "en") => render(<I18nProvider locale={locale}>{ui}</I18nProvider>);
const lines = (container: HTMLElement) => [...container.querySelectorAll<SVGPathElement>("path.dc-chart-line:not(.dc-chart-partial)")];

describe("MultiLineChart", () => {
  it("draws each line in the fixed colour order, in the order given", () => {
    const { container } = draw(<MultiLineChart title="Visitors by country" series={FIVE} />);
    expect(lines(container).map((line) => line.style.stroke)).toEqual([1, 2, 3, 4, 5].map((n) => `var(--dc-color-chart-${n})`));
    expect(lines(container).map((line) => line.getAttribute("data-series"))).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("draws the Other line in the other token, dashed, whatever its place", () => {
    const { container } = draw(
      <MultiLineChart title="V" series={series([["Canada", [1, 2, 3]]])} other={{ label: "Other", points: [3, 2, 1].map((value, i) => ({ label: day(i), value })) }} />,
    );
    const drawn = lines(container);
    expect(drawn.map((line) => line.style.stroke)).toEqual(["var(--dc-color-chart-1)", "var(--dc-color-chart-other)"]);
    expect(drawn[1]).toHaveAttribute("data-series", "other");
  });

  it("draws only the first five lines", () => {
    const six = series([...FIVE.lines.map((line) => [line.label, line.points.map((point) => point.value)] as [string, number[]]), ["Spain", [1, 1, 1]]]);
    const { container } = draw(<MultiLineChart title="V" series={six} />);
    expect(lines(container)).toHaveLength(5);
    expect(screen.queryByText("Spain")).toBeNull();
  });

  it("names every line in a legend, with its line style as well as its colour", () => {
    const { container } = draw(<MultiLineChart title="Visitors by country" series={FIVE} />);
    const legend = screen.getByRole("list", { name: "Visitors by country legend" });
    expect(legend.textContent).toBe("United StatesCanadaBrazilGermanyFrance");
    const swatches = [...legend.querySelectorAll("svg line")];
    expect(swatches.map((swatch) => swatch.getAttribute("data-series"))).toEqual(["1", "2", "3", "4", "5"]);
    expect(swatches.map((swatch) => (swatch as SVGLineElement).style.stroke)).toEqual(lines(container).map((line) => line.style.stroke));
    expect(swatches.every((swatch) => swatch.classList.contains("dc-chart-line"))).toBe(true);
  });

  it("hides and shows a line from its legend entry, and never empties the chart", async () => {
    const { container } = draw(<MultiLineChart title="V" series={series([["A", [1, 2, 3]], ["B", [4, 5, 6]]])} />);
    const a = screen.getByRole("button", { name: "A" });
    const b = screen.getByRole("button", { name: "B" });
    await userEvent.click(a);
    expect(lines(container)).toHaveLength(1);
    expect(a).toHaveAttribute("aria-pressed", "false");
    expect(b).toBeDisabled();
    await userEvent.click(a);
    expect(lines(container)).toHaveLength(2);
  });

  it("scales to the lines shown", async () => {
    const { container } = draw(<MultiLineChart title="V" series={series([["Big", [900, 1000, 1200]], ["Small", [1, 2, 3]]])} />);
    const top = () => container.querySelector(".dc-chart-y-labels li")?.textContent;
    expect(top()).toBe("1.2K");
    await userEvent.click(screen.getByRole("button", { name: "Big" }));
    expect(top()).not.toBe("1.2K");
  });

  it("shows every line again when the lines it hid are replaced", async () => {
    const view = draw(<MultiLineChart title="V" series={series([["A", [1, 2, 3]], ["B", [4, 5, 6]]])} />);
    await userEvent.click(screen.getByRole("button", { name: "A" }));
    view.rerender(
      <I18nProvider locale="en">
        <MultiLineChart title="V" series={series([["C", [1, 2, 3]], ["D", [4, 5, 6]]])} />
      </I18nProvider>,
    );
    expect(lines(view.container)).toHaveLength(2);
  });

  it("moves a crosshair with the arrow keys and names every line at that point, largest first", async () => {
    draw(<MultiLineChart title="Visitors by country" series={FIVE} formatValue={visitors} />);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Sep 2: United States 10 visitors, Canada 5 visitors, Brazil 2 visitors, Germany 2 visitors, France 1 visitors",
    );
  });

  it("describes the plot with the arrow-key hint and the legend", () => {
    draw(<MultiLineChart title="V" series={FIVE} />);
    expect(screen.getByRole("img")).toHaveAccessibleDescription(/Use the left and right arrow keys.*United States Canada/);
  });

  it("totals the lines for a screen reader, or says what it is given", () => {
    const { rerender } = draw(<MultiLineChart title="Visitors by country" series={series([["Canada", [1, 2, 3]], ["Brazil", [4, 5, 6]]])} formatValue={visitors} />);
    expect(screen.getByRole("img")).toHaveAccessibleName("Visitors by country: Canada 6 visitors, Brazil 15 visitors in total");
    rerender(
      <I18nProvider locale="en">
        <MultiLineChart title="Share" series={series([["Canada", [1, 2, 3]], ["Brazil", [4, 5, 6]]])} description="Canada's share fell." />
      </I18nProvider>,
    );
    expect(screen.getByRole("img")).toHaveAccessibleName("Canada's share fell.");
  });

  it("shows the nearest point on a tap and moves it on the next, naming every line", () => {
    const { container } = draw(<MultiLineChart title="V" series={series([["A", [1, 2, 3, 4, 5]], ["B", [5, 4, 3, 2, 1]]])} />);
    const svg = screen.getByRole("img");
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 100, right: 400, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.pointerUp(svg, { clientX: 200, pointerType: "touch" });
    expect(screen.getByRole("status")).toHaveTextContent("Sep 3: A 3, B 3");
    fireEvent.pointerUp(svg, { clientX: 400, pointerType: "touch" });
    expect(screen.getByRole("status")).toHaveTextContent("Sep 5: A 5, B 1");
    expect(container.querySelectorAll(".dc-chart-point-active")).toHaveLength(2);
    fireEvent.pointerDown(document.body, { pointerType: "touch" });
    expect(container.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
  });

  it("follows a mouse by hovering", () => {
    draw(<MultiLineChart title="V" series={series([["A", [1, 2, 3, 4, 5]], ["B", [5, 4, 3, 2, 1]]])} />);
    const svg = screen.getByRole("img");
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 100, right: 400, bottom: 100, x: 0, y: 0, toJSON: () => ({}) });
    fireEvent.pointerMove(svg, { clientX: 0, pointerType: "mouse" });
    expect(screen.getByRole("status")).toHaveTextContent("Sep 1: B 5, A 1");
  });

  it("stops the crosshair only where a shown line has a figure", async () => {
    draw(<MultiLineChart title="V" series={series([["A", [1, null, 3]], ["B", [4, 5, null]]])} />);
    await userEvent.click(screen.getByRole("button", { name: "B" }));
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("img")).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("Sep 3: A 3");
  });

  it("offers the numbers as a table with a column per line", async () => {
    draw(<MultiLineChart title="Visitors by country" series={FIVE} />);
    await userEvent.click(screen.getByRole("button", { name: "Show Visitors by country as a table" }));
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Date", "United States", "Canada", "Brazil", "Germany", "France"]);
    expect(screen.getByRole("rowheader", { name: "Sep 1" })).toBeInTheDocument();
  });

  it("writes each cell with its unit, and a gap as 'No data'", async () => {
    draw(<MultiLineChart title="V" series={series([["A", [1, null, 3]], ["B", [4, 5, 6]]])} formatValue={visitors} />);
    await userEvent.click(screen.getByRole("button", { name: /as a table/ }));
    const row = screen.getByRole("rowheader", { name: "Sep 2" }).closest("tr")!;
    expect(within(row).getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["No data", "5 visitors"]);
  });

  it("shows each line's figure with its style rather than dots for a single point", () => {
    const { container } = draw(<MultiLineChart title="V" series={series([["Canada", [7]], ["Brazil", [3]]])} formatValue={visitors} />);
    expect(container.querySelector("path.dc-chart-line")).toBeNull();
    expect(screen.getByText("Canada: 7 visitors on Sep 1")).toBeInTheDocument();
    expect(container.querySelectorAll(".dc-chart-single-list svg line")).toHaveLength(2);
  });

  it("writes the single-point words in French", () => {
    draw(<MultiLineChart title="V" series={series([["Canada", [7]]])} formatValue={(n) => `${n} visiteurs`} />, "fr");
    expect(screen.getByText("Canada : 7 visiteurs le 1 sept.")).toBeInTheDocument();
  });

  it("shows the empty state for no lines and for lines with no figures", () => {
    const { unmount } = draw(<MultiLineChart title="V" series={{ bucket: "day", lines: [] }} />);
    expect(screen.getByText("No data")).toBeInTheDocument();
    unmount();
    draw(<MultiLineChart title="V" series={series([["A", [null, null]]])} />);
    expect(screen.getByText("No data")).toBeInTheDocument();
  });

  it("passes the frame's other states through", () => {
    draw(<MultiLineChart title="V" series={FIVE} status="error" message="Broken" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Broken");
  });

  describe("renders without NaN or Infinity", () => {
    const cases: [string, MultiSeries][] = [
      ["a single point", series([["A", [3]], ["B", [4]]])],
      ["all-equal values", series([["A", [5, 5, 5]], ["B", [5, 5, 5]]])],
      ["all zeros", series([["A", [0, 0, 0]], ["B", [0, 0, 0]]])],
      ["gaps", series([["A", [null, 2, null, 4]], ["B", [1, null, 3, null]]])],
      ["a line shorter than the others", series([["A", [1, 2, 3, 4]], ["B", [1, 2]]])],
      ["values that are not numbers", series([["A", [1, Number.NaN, 3]], ["B", [Number.POSITIVE_INFINITY, 2, 3]]])],
      ["a line with no points", series([["A", [1, 2, 3]], ["B", []]])],
      ["an empty chart", { bucket: "day", lines: [] }],
    ];
    it.each(cases)("%s", async (_name, data) => {
      const { container } = draw(<MultiLineChart title="V" series={data} other={{ label: "Other", points: [] }} />);
      expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.keyboard("{ArrowRight}");
      expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
    });
  });

  it("draws a partial bucket dashed with a dashed dot", () => {
    const partial = series([["A", [1, 2, 3]]], "week");
    partial.lines[0]!.points[2] = { ...partial.lines[0]!.points[2]!, partial: true };
    const { container } = draw(<MultiLineChart title="V" series={partial} />);
    expect(container.querySelector("path.dc-chart-partial")).not.toBeNull();
    expect(container.querySelectorAll(".dc-chart-point-partial")).toHaveLength(1);
  });

  it("passes axe, in its states", async () => {
    const { container } = draw(<MultiLineChart title="Visitors by country" series={FIVE} other={{ label: "Other", points: FIVE.lines[0]!.points }} />);
    await expectNoAxeViolations(container);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByRole("button", { name: /as a table/ }));
    await expectNoAxeViolations(container);
  });
});
