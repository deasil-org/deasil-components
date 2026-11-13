import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { LineChart, trendSummary } from "./line-chart.tsx";
import type { Point } from "./states.ts";

const CSS = readFileSync(join(import.meta.dirname, "charts.css"), "utf8");

const days = (values: (number | null)[]): Point[] =>
  values.map((value, i) => ({ label: `2026-09-${String(i + 1).padStart(2, "0")}`, value }));

const inLocale = (ui: ReactElement, locale = "en") => <I18nProvider locale={locale}>{ui}</I18nProvider>;
const draw = (ui: ReactElement, locale = "en") => render(inLocale(ui, locale));
const visitors = (value: number) => `${value} visitors`;

/** The drawing at 320 units wide, 100px from the left: a pointer's x maps onto the plot. */
function sizeSvg(svg: Element) {
  svg.getBoundingClientRect = () => ({ left: 100, top: 0, width: 320, height: 110, right: 420, bottom: 110, x: 100, y: 0, toJSON: () => ({}) });
}

/** Nothing the chart draws or writes may carry NaN or Infinity. */
function expectFinite(container: HTMLElement) {
  expect(container.innerHTML).not.toMatch(/NaN|Infinity|undefined/);
}

describe("plot CSS", () => {
  it("leaves room above the drawing for the top value label, which hangs half above the first gridline", () => {
    const plot = CSS.match(/\.dc-chart-plot\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(plot).toMatch(/padding-block-start:\s*calc\(var\(--dc-text-xs\) \* var\(--dc-text-xs-line-height\) \/ 2\)/);
  });
});

describe("LineChart", () => {
  it.each(["en", "fr", "es", "pt", "de"])("writes the single-point sentence whole, with the figure inside it, in %s", (locale) => {
    const { container } = draw(<LineChart title="V" points={days([37])} formatValue={(n) => `<${n}>`} />, locale);
    const text = container.querySelector("p.dc-chart-single")!.textContent!;
    expect(text).toMatch(/^<37> \S/);
    expect(text).not.toMatch(/[{}]/);
    expect(text).toMatch(/Sep|sept|set|\./);
  });

  it("shows the figure with its unit, not a one-dot line, for a single point", () => {
    const { container } = draw(<LineChart title="Visitors per day" points={days([37])} formatValue={visitors} />);
    expect(screen.getByText("37 visitors")).toBeInTheDocument();
    expect(container.querySelector("p.dc-chart-single")!.textContent).toBe("37 visitors on Sep 1. A line needs a second point.");
    expect(container.querySelector("path.dc-chart-line")).toBeNull();
    expectFinite(container);
  });

  it("writes values as plain numbers for the active locale by default", () => {
    draw(<LineChart title="Visitors" points={days([12345])} />, "de");
    expect(screen.getByText("12.345")).toBeInTheDocument();
  });

  it("marks every point when there are few, and none when there are many", () => {
    const { container, unmount } = draw(<LineChart title="V" points={days([1, 2, 3])} />);
    expect(container.querySelectorAll(".dc-chart-point-hollow")).toHaveLength(3);
    unmount();
    const many = draw(<LineChart title="V" points={days(Array(20).fill(5))} />);
    expect(many.container.querySelectorAll(".dc-chart-point-hollow")).toHaveLength(0);
  });

  it("labels three round gridlines from zero, as the language writes them", () => {
    const { container } = draw(<LineChart title="V" points={days([400, 1930, 1200])} />);
    const labels = () => [...container.querySelectorAll(".dc-chart-y-labels li")].map((label) => label.textContent);
    expect(labels()).toEqual(["2K", "1K", "0"]);
    expect(container.querySelectorAll("line.dc-chart-gridline")).toHaveLength(3);
  });

  it("keeps its text out of the stretched drawing", () => {
    const { container } = draw(<LineChart title="V" points={days([1, 2, 3])} />);
    expect(container.querySelector("svg.dc-chart-svg text")).toBeNull();
    expect(container.querySelector("svg.dc-chart-svg")).toHaveAttribute("preserveAspectRatio", "none");
    expect(screen.getByText("Sep 1")).toBeInTheDocument();
    expect(screen.getByText("Sep 3")).toBeInTheDocument();
  });

  it("paints its line and fill with the first series token, never a resolved colour", () => {
    const { container } = draw(<LineChart title="V" points={days([1, 2, 3])} />);
    const line = container.querySelector("path.dc-chart-line") as SVGPathElement;
    expect(line.style.stroke).toBe("var(--dc-color-chart-1)");
    expect((container.querySelector("path.dc-chart-fill") as SVGPathElement).style.fill).toBe("var(--dc-color-chart-1)");
  });

  it("switches to its table from a pressed button, with the unit in each cell", async () => {
    draw(<LineChart title="Visitors per day" points={days([1, 2, 3])} formatValue={visitors} />);
    const toggle = screen.getByRole("button", { name: "Show Visitors per day as a table" });
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("rowheader", { name: "Sep 1" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "2 visitors" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Date", "Visitors per day"]);
  });

  it("shows a gap as 'No data' in the table", async () => {
    draw(<LineChart title="V" points={days([1, null, 3])} />);
    await userEvent.click(screen.getByRole("button", { name: /as a table/ }));
    expect(screen.getByRole("cell", { name: "No data" })).toBeInTheDocument();
  });

  it("breaks the line at a gap instead of drawing across it", () => {
    const { container } = draw(<LineChart title="V" points={days([1, 2, null, 4, 5])} />);
    const d = container.querySelector("path.dc-chart-line")?.getAttribute("d") ?? "";
    expect(d.match(/M/g)).toHaveLength(2);
    expectFinite(container);
  });

  describe("renders without NaN or Infinity in any attribute", () => {
    const cases: [string, Point[]][] = [
      ["a single point", days([5])],
      ["a single point of zero", days([0])],
      ["all-equal values", days([7, 7, 7, 7])],
      ["all zeros", days([0, 0, 0])],
      ["gaps", days([null, 3, null, 5, null])],
      ["only gaps", days([null, null])],
      ["an empty series", []],
      ["a value that is not a number", days([1, Number.NaN, 3, Number.POSITIVE_INFINITY, 5])],
      ["negative values", days([-4, 2, -1, 6])],
      ["labels that are not dates", [{ label: "first", value: 1 }, { label: "second", value: 2 }, { label: "third", value: 4 }]],
      ["a partial bucket alone at the end", [...days([1, 2, 3]), { label: "2026-09-04", value: 1, partial: true as const }]],
      ["many points", days(Array.from({ length: 90 }, (_, i) => i % 9))],
    ];
    it.each(cases)("%s", async (_name, points) => {
      const { container } = draw(<LineChart title="V" points={points} />);
      expectFinite(container);
      for (const element of container.querySelectorAll("[d], [x1], [x2], [y1], [y2], [style]")) {
        for (const name of ["d", "x1", "x2", "y1", "y2", "style"]) {
          expect(element.getAttribute(name) ?? "").not.toMatch(/NaN|Infinity/);
        }
      }
      await userEvent.click(screen.queryByRole("button", { name: /as a table/ }) ?? document.body);
      expectFinite(container);
    });
  });

  it("draws a flat line of zeros on a 0, 1, 2 scale", () => {
    const { container } = draw(<LineChart title="V" points={days([0, 0, 0])} />);
    expect([...container.querySelectorAll(".dc-chart-y-labels li")].map((label) => label.textContent)).toEqual(["2", "1", "0"]);
    expect(container.querySelector("path.dc-chart-line")?.getAttribute("d")).toMatch(/M/);
  });

  it("keeps a negative value on the plot rather than below it", () => {
    const { container } = draw(<LineChart title="V" points={days([-4, 2, 6])} />);
    for (const dot of container.querySelectorAll<HTMLElement>(".dc-chart-point")) {
      expect(Number.parseFloat(dot.style.top)).toBeLessThanOrEqual(100);
    }
  });

  it("shows the empty state when no point has a value", () => {
    draw(<LineChart title="V" points={days([null, null])} />);
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("takes its own empty words", () => {
    draw(<LineChart title="V" points={[]} empty={{ title: "Nothing yet", description: "Check back later" }} />);
    expect(screen.getByText("Nothing yet")).toBeInTheDocument();
  });

  it("passes loading, error and retry through the frame", async () => {
    const onRetry = vi.fn();
    const { rerender } = draw(<LineChart title="V" points={[]} status="loading" />);
    expect(screen.getByRole("region", { name: "V" })).toHaveAttribute("aria-busy", "true");
    rerender(inLocale(<LineChart title="V" points={[]} status="error" message="The figures could not be loaded." onRetry={onRetry} />));
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toHaveTextContent("The figures could not be loaded.");
  });

  it("draws a partial status with its note", () => {
    draw(<LineChart title="V" points={days([1, 2, 3])} status="partial" />);
    expect(screen.getByText("Some of this data is still arriving.")).toBeInTheDocument();
  });

  describe("trend summary", () => {
    it("names direction, ends and total, with the unit", () => {
      draw(<LineChart title="Visitors per day" points={days([2, 5])} formatValue={visitors} />);
      expect(screen.getByRole("img", { name: "Visitors per day: rising from 2 visitors on Sep 1 to 5 visitors on Sep 2, 7 visitors in total" })).toBeInTheDocument();
    });

    it("says falling, flat and none", () => {
      const t = (points: Point[]) => {
        const { container } = draw(<LineChart title="V" points={points} />);
        return container.querySelector("svg.dc-chart-svg")?.getAttribute("aria-label");
      };
      expect(t(days([5, 2]))).toMatch(/V: falling from 5 on Sep 1 to 2 on Sep 2, 7 in total/);
      expect(t(days([4, 9, 4]))).toMatch(/V: flat from 4 on Sep 1 to 4 on Sep 3, 17 in total/);
    });

    it("is written in the other languages with the values in place", () => {
      const { container } = draw(<LineChart title="Visiteurs" points={days([2, 5])} formatValue={(n) => `${n} visiteurs`} />, "fr");
      expect(container.querySelector("svg.dc-chart-svg")).toHaveAttribute(
        "aria-label",
        "Visiteurs : en hausse, de 2 visiteurs le 1 sept. à 5 visiteurs le 2 sept., 7 visiteurs au total",
      );
    });

    it.each(["en", "fr", "es", "pt", "de"])("has every direction in %s with no placeholder left", (locale) => {
      const strings = (key: string, values?: Record<string, string | number>) =>
        `${key}:${Object.values(values ?? {}).join("|")}`;
      expect(trendSummary({ title: "T", points: [], strings, locale })).toBe("trendNone:T");
      draw(<LineChart title="T" points={days([1, 3, 2])} />, locale);
      expect(screen.getByRole("img").getAttribute("aria-label")).not.toMatch(/[{}]/);
    });

    it("leaves out gaps when it finds the ends", () => {
      const strings = (key: string, values?: Record<string, string | number>) => `${key} ${values?.first} ${values?.last} ${values?.total}`;
      expect(trendSummary({ title: "T", points: days([null, 2, null, 6, null]), strings, locale: "en" })).toBe("trendRising 2 6 8");
    });
  });

  describe("inspecting a point", () => {
    it("announces each point through a live region as the arrow keys move along the line", async () => {
      const { container } = draw(<LineChart title="V" points={days([2, 5, 7])} formatValue={visitors} />);
      expect(container.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
      // The table switch in the title bar comes first, then the chart.
      await userEvent.tab();
      await userEvent.tab();
      expect(screen.getByRole("img")).toHaveFocus();
      expect(screen.getByRole("status")).toHaveTextContent("Sep 1: 2 visitors");
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("Sep 2: 5 visitors");
      await userEvent.keyboard("{End}");
      expect(screen.getByRole("status")).toHaveTextContent("Sep 3: 7 visitors");
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("Sep 3: 7 visitors");
      await userEvent.keyboard("{Home}");
      expect(screen.getByRole("status")).toHaveTextContent("Sep 1: 2 visitors");
      await userEvent.keyboard("{Escape}");
      expect(container.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("Sep 1: 2 visitors");
    });

    it("tells keyboard users how, through the plot's description", () => {
      draw(<LineChart title="V" points={days([2, 5, 7])} />);
      expect(screen.getByRole("img")).toHaveAccessibleDescription("Use the left and right arrow keys to move between points");
    });

    it("skips a gap when stepping", async () => {
      draw(<LineChart title="V" points={days([2, null, 7])} />);
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.keyboard("{ArrowRight}");
      expect(screen.getByRole("status")).toHaveTextContent("Sep 3: 7");
    });

    it("shows the point's figure beside the crosshair, not only to a screen reader", async () => {
      const { container } = draw(<LineChart title="V" points={days([2, 5, 7])} formatValue={visitors} />);
      await userEvent.tab();
      await userEvent.tab();
      await userEvent.keyboard("{ArrowRight}");
      const tooltip = container.querySelector(".dc-chart-tooltip[data-open]");
      expect(tooltip?.querySelector(".dc-chart-tooltip-day")).toHaveTextContent("Sep 2");
      expect(tooltip?.querySelector(".dc-chart-tooltip-value")).toHaveTextContent("5 visitors");
      expect(container.querySelector("line.dc-chart-crosshair")).not.toBeNull();
    });

    it("follows a mouse, wherever the chart sits and however wide it is drawn", () => {
      const { container } = draw(<LineChart title="V" points={days([1, 2, 3, 4, 5])} />);
      const svg = screen.getByRole("img");
      sizeSvg(svg);
      // Over the filled area, a child of the svg, at the horizontal middle.
      fireEvent.pointerMove(container.querySelector("path.dc-chart-fill")!, { clientX: 260, clientY: 50, pointerType: "mouse" });
      expect(screen.getByRole("status")).toHaveTextContent("Sep 3: 3");
      fireEvent.pointerMove(svg, { clientX: 100, pointerType: "mouse" });
      expect(screen.getByRole("status")).toHaveTextContent("Sep 1: 1");
      fireEvent.pointerLeave(svg, { pointerType: "mouse" });
      expect(container.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
    });

    it("shows the nearest point on a tap, moves it on a second tap, and keeps it after the finger lifts", () => {
      const { container } = draw(<LineChart title="V" points={days([1, 2, 3, 4, 5])} />);
      const svg = screen.getByRole("img");
      sizeSvg(svg);
      fireEvent.pointerUp(svg, { clientX: 260, pointerType: "touch" });
      expect(screen.getByRole("status")).toHaveTextContent("Sep 3: 3");
      // A touch ends with a leave and never hovers: neither dismisses it.
      fireEvent.pointerLeave(svg, { pointerType: "touch" });
      fireEvent.pointerMove(svg, { clientX: 100, pointerType: "touch" });
      expect(screen.getByRole("status")).toHaveTextContent("Sep 3: 3");
      fireEvent.pointerUp(svg, { clientX: 420, pointerType: "touch" });
      expect(screen.getByRole("status")).toHaveTextContent("Sep 5: 5");
      expect(container.querySelector(".dc-chart-point-active")).not.toBeNull();
    });

    it("dismisses on a tap outside the plot, and not on a tap inside it", () => {
      const { container } = draw(
        <>
          <LineChart title="V" points={days([1, 2, 3, 4, 5])} />
          <p data-testid="elsewhere">Elsewhere</p>
        </>,
      );
      const svg = screen.getByRole("img");
      sizeSvg(svg);
      fireEvent.pointerUp(svg, { clientX: 260, pointerType: "touch" });
      fireEvent.pointerDown(container.querySelector(".dc-chart-canvas")!, { pointerType: "touch" });
      expect(container.querySelector(".dc-chart-tooltip[data-open]")).not.toBeNull();
      fireEvent.pointerDown(screen.getByTestId("elsewhere"), { pointerType: "touch" });
      expect(container.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
    });

    it("ignores a pointer with no width to measure", () => {
      const { container } = draw(<LineChart title="V" points={days([1, 2, 3])} />);
      fireEvent.pointerUp(screen.getByRole("img"), { clientX: 10, pointerType: "touch" });
      expect(container.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
    });

    it("flips the tooltip to the left past the middle of the plot", () => {
      const { container } = draw(<LineChart title="V" points={days([1, 2, 3, 4, 5])} />);
      const svg = screen.getByRole("img");
      sizeSvg(svg);
      fireEvent.pointerUp(svg, { clientX: 100, pointerType: "touch" });
      expect(container.querySelector(".dc-chart-tooltip")).toHaveAttribute("data-side", "right");
      fireEvent.pointerUp(svg, { clientX: 420, pointerType: "touch" });
      expect(container.querySelector(".dc-chart-tooltip")).toHaveAttribute("data-side", "left");
    });
  });

  it("names weeks by their Monday and says when the range cuts one", async () => {
    draw(
      <LineChart
        title="Visitors per week"
        bucket="week"
        points={[
          { label: "2026-08-31", value: 4, partial: true },
          { label: "2026-09-07", value: 6 },
        ]}
      />,
    );
    await userEvent.tab();
    await userEvent.tab();
    expect(screen.getByRole("status")).toHaveTextContent("Week of Aug 31, 2026 (partial): 4");
  });

  it("draws a partial end dashed with a dashed dot, so it does not read as a drop", () => {
    const { container } = draw(<LineChart title="V" points={[...days([5, 6, 7, 8]), { label: "2026-09-05", value: 2, partial: true }]} />);
    const dashed = container.querySelector("path.dc-chart-partial");
    expect(dashed?.getAttribute("d")?.match(/[ML]/g)).toHaveLength(2);
    expect(container.querySelectorAll(".dc-chart-point-partial")).toHaveLength(1);
    const solid = [...container.querySelectorAll("path.dc-chart-line")].find((path) => !path.classList.contains("dc-chart-partial"));
    expect(solid?.getAttribute("d")?.match(/[ML]/g)).toHaveLength(4);
  });

  it("passes axe, drawn and as a table", async () => {
    const { container } = draw(<LineChart title="Visitors" points={days([2, 5, 7])} />);
    await expectNoAxeViolations(container);
    await userEvent.click(screen.getByRole("button", { name: /as a table/ }));
    await expectNoAxeViolations(container);
  });

  it("passes axe with a tooltip open and as a single point", async () => {
    const { container, unmount } = draw(<LineChart title="Visitors" points={days([2, 5, 7])} />);
    await userEvent.tab();
    await userEvent.tab();
    await expectNoAxeViolations(container);
    unmount();
    const single = draw(<LineChart title="Visitors" points={days([5])} />);
    await expectNoAxeViolations(single.container);
  });

  it("takes its heading level and class name", () => {
    const { container } = draw(<LineChart title="V" points={days([1, 2])} headingLevel={2} className="mine" />);
    expect(screen.getByRole("heading", { level: 2, name: "V" })).toBeInTheDocument();
    expect(container.querySelector(".dc-chart-frame.mine")).not.toBeNull();
  });

  describe("forced colours", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));

    it("tells the series apart by dash, since every line draws in one colour", () => {
      for (const n of ["2", "3", "4", "5", "other"]) expect(forced).toContain(`.dc-chart-series[data-series="${n}"]`);
      const dashes = [...forced.matchAll(/data-series="[^"]+"\] \{\s*stroke-dasharray: ([^;]+);/g)].map((match) => match[1]);
      expect(new Set(dashes).size).toBe(dashes.length);
    });

    it("uses butt caps so a dash keeps its length and its gap, on lines and swatches", () => {
      expect(forced).toMatch(/\.dc-chart-series,[^{]*\.dc-chart-swatch-line[^{]*\{[^}]*stroke-linecap: butt/);
    });

    it("gives each series a pattern that repeats at least once within the 18px swatch", () => {
      const dashes = [...forced.matchAll(/data-series="[^"]+"\] \{\s*stroke-dasharray: ([^;]+);/g)].map((match) =>
        match[1]!.trim().split(/\s+/).map(Number),
      );
      expect(dashes).toHaveLength(5);
      for (const pattern of dashes) {
        const sum = pattern.reduce((a, b) => a + b, 0);
        expect(pattern.length % 2 === 0 ? sum : 2 * sum).toBeLessThanOrEqual(18);
        const gaps = pattern.filter((_, index) => index % 2 === 1);
        expect(Math.min(...gaps)).toBeGreaterThanOrEqual(2);
      }
    });

    it("lets a partial segment keep its series' dash, marked by its dot instead", () => {
      const partial = forced.indexOf(".dc-chart-series.dc-chart-partial");
      expect(partial).toBeGreaterThan(-1);
      expect(forced.slice(partial, forced.indexOf("}", partial))).toContain("stroke-dasharray: none");
      expect(partial).toBeLessThan(forced.indexOf('.dc-chart-series[data-series="2"]'));
      expect(forced).toMatch(/\.dc-chart-point-partial \{[^}]*border-color: CanvasText/);
    });

    it("draws the dots, tooltip and crosshair with system colours", () => {
      expect(forced).toMatch(/\.dc-chart-point-active \{[^}]*background: CanvasText/);
      expect(forced).toMatch(/\.dc-chart-tooltip \{[^}]*border-color: CanvasText/);
      expect(forced).toMatch(/\.dc-chart-crosshair \{[^}]*stroke: CanvasText/);
    });

    it("keeps the series lines as classes that draw in CanvasText", () => {
      expect(forced).toMatch(/\.dc-chart-line,[^{]*\{\s*stroke: CanvasText !important/);
    });
  });
});
