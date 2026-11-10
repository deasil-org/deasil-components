import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Choropleth } from "./choropleth.tsx";
import { squares } from "./choropleth-fixture.ts";

const CSS = readFileSync(join(import.meta.dirname, "maps.css"), "utf8");
const DOC = readFileSync(join(import.meta.dirname, "../../docs/components/choropleth.md"), "utf8");

const draw = (ui: ReactElement, locale = "en") => render(<I18nProvider locale={locale}>{ui}</I18nProvider>);
const map = (props: Partial<Parameters<typeof Choropleth>[0]> = {}) =>
  draw(<Choropleth title="Sales by region" geography={squares()} values={{ AA: 100, BB: 10 }} {...props} />);
// The Table switch comes first; the map is the next stop.
const focusMap = async () => {
  await userEvent.tab();
  await userEvent.tab();
};
const shape = (id: string) => document.querySelector<SVGPathElement>(`path[data-shape="${id}"]`)!;

describe("Choropleth", () => {
  it("shades each shape that has a value by its band, leaves the rest neutral, and makes only the map focusable", () => {
    map();
    expect(shape("AA").getAttribute("class")).toMatch(/dc-map-band-5/);
    expect(shape("BB").getAttribute("class")).toMatch(/dc-map-band-1/);
    expect(shape("CC").getAttribute("class")).toMatch(/dc-map-shape-none/);
    expect(document.querySelectorAll("path[tabindex]")).toHaveLength(0);
    expect(screen.getByRole("img", { name: "Sales by region: 2 regions with data; Alpha highest, with 100" })).toHaveAttribute("tabindex", "0");
  });

  it("takes the region's id and name from the properties it is told to", () => {
    const geography = squares();
    for (const feature of geography.features) {
      feature.properties = { code: String(feature.properties!.id).toLowerCase(), label: `Land ${feature.properties!.name}` };
    }
    map({ geography, values: { aa: 5 }, idProperty: "code", nameProperty: "label" });
    expect(shape("aa").getAttribute("class")).toMatch(/dc-map-band-3/);
    expect(screen.getByRole("img", { name: "Sales by region: 1 region with data: Land Alpha, 5" })).toBeInTheDocument();
  });

  it("falls back to the feature's own id, and an id as its name", () => {
    const geography = squares();
    geography.features[0] = { ...geography.features[0]!, id: "ZZ", properties: {} };
    map({ geography, values: { ZZ: 4 } });
    expect(shape("ZZ").getAttribute("class")).toMatch(/dc-map-band-3/);
    expect(screen.getByRole("img", { name: /ZZ, 4/ })).toBeInTheDocument();
  });

  it("moves between shapes with values with the arrow keys, highest first, and names each", async () => {
    map();
    await focusMap();
    expect(screen.getByRole("status").textContent).toContain("Alpha, 100, 91%");
    await userEvent.keyboard("{ArrowRight}");
    expect(shape("BB")).toHaveAttribute("data-active");
    expect(screen.getByRole("status").textContent).toContain("Bravo, 10, 9%");
    await userEvent.keyboard("{ArrowRight}");
    expect(shape("BB")).toHaveAttribute("data-active");
    await userEvent.keyboard("{Home}");
    expect(shape("AA")).toHaveAttribute("data-active");
    await userEvent.keyboard("{End}");
    expect(shape("BB")).toHaveAttribute("data-active");
    await userEvent.keyboard("{Escape}");
    expect(document.querySelector("path[data-active]")).toBeNull();
  });

  it("calls onSelect with the active region on Enter, and with a shape's region on click", async () => {
    const onSelect = vi.fn();
    map({ onSelect });
    await focusMap();
    await userEvent.keyboard("{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith("AA");
    await userEvent.click(shape("BB"));
    expect(onSelect).toHaveBeenLastCalledWith("BB");
    await userEvent.click(shape("CC"));
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it("shows a shape's figures on hover, beside the shape", async () => {
    map();
    await userEvent.hover(shape("BB"));
    const tooltip = document.querySelector<HTMLElement>(".dc-chart-tooltip")!;
    expect(tooltip.textContent).toContain("Bravo");
    expect(tooltip.textContent).toContain("10 · 9%");
    expect(Number.parseFloat(tooltip.style.left)).toBeGreaterThan(30);
    expect(Number.parseFloat(tooltip.style.left)).toBeLessThan(70);
    await userEvent.unhover(shape("BB"));
    expect(document.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
  });

  it("opens no tooltip when the map is clicked with a mouse away from a shape with a value", async () => {
    map();
    await userEvent.click(shape("CC"));
    expect(document.querySelector(".dc-chart-tooltip[data-open]")).toBeNull();
    expect(document.querySelector("path[data-active]")).toBeNull();
  });

  it("writes values with formatValue", async () => {
    map({ formatValue: (value) => `${value} units` });
    await focusMap();
    expect(screen.getByRole("status").textContent).toContain("Alpha, 100 units, 91%");
  });

  it("names every band in its legend", () => {
    map();
    expect(screen.getByRole("list", { name: "Sales by region legend" }).textContent).toBe("1–10" + "11+" + "No data");
  });

  it("says how many regions with values it cannot draw", () => {
    map({ values: { AA: 100, BB: 10, SG: 3 } });
    expect(screen.getByText("1 region with data is too small to draw or is not in the map; it is in the table.")).toBeTruthy();
  });

  it("says when there is nothing to map, with no legend", () => {
    map({ values: {} });
    expect(screen.getAllByText("Sales by region: no values to map").length).toBeGreaterThan(0);
    expect(screen.queryByRole("list", { name: /legend/ })).toBeNull();
  });

  it("ignores values that are zero, negative or not finite", () => {
    map({ values: { AA: 0, BB: -3, CC: Number.NaN } });
    expect(screen.getAllByText("Sales by region: no values to map").length).toBeGreaterThan(0);
  });

  it("offers every value in the table, with a link for each region when href is given", async () => {
    map({ values: { AA: 100, BB: 10, SG: 3 }, href: (id) => `/region/${id}` });
    await userEvent.click(screen.getByRole("button", { name: "Show Sales by region as a table" }));
    const rows = [...screen.getByRole("table").querySelectorAll("tbody tr")].map((row) => row.textContent);
    expect(rows).toEqual(["Alpha10088%", "Bravo109%", "SG33%"]);
    expect(screen.getByRole("link", { name: "Alpha" })).toHaveAttribute("href", "/region/AA");
  });

  it("shows the loading and error states of the frame instead of the map", () => {
    const { unmount } = map({ status: "loading" });
    expect(document.querySelector("svg.dc-map-svg")).toBeNull();
    unmount();
    map({ status: "error", onRetry: () => {} });
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("draws a country upright, turned to its own central meridian", () => {
    const ring = (x: number) => [[[x, 50], [x, 60], [x + 10, 60], [x + 10, 50], [x, 50]]];
    const feature = (id: string, x: number) => ({
      type: "Feature" as const,
      properties: { id, name: id },
      geometry: { type: "Polygon", coordinates: ring(x) },
    });
    const geography = { type: "FeatureCollection" as const, features: [feature("WW", -130), feature("EE", -70)] };
    map({ geography, values: { WW: 5, EE: 5 }, projection: "conformalConic" });
    const start = (id: string) => (shape(id).getAttribute("d") ?? "").match(/M([-\d.]+),([-\d.]+)/)!.slice(1).map(Number);
    const [westX, westY] = start("WW");
    const [eastX, eastY] = start("EE");
    expect(westX!).toBeLessThan(eastX!);
    expect(Math.abs(westY! - eastY!)).toBeLessThan(Math.abs(eastX! - westX!) / 4);
  });

  it("speaks French, with the figures in the language's format", () => {
    draw(<Choropleth title="Ventes" geography={squares()} values={{ AA: 1234, BB: 10, XX: 1 }} />, "fr");
    expect(screen.getByRole("img", { name: /Ventes : 3 régions avec données ; Alpha en tête, avec 1\s234/ })).toBeInTheDocument();
    expect(screen.getByText(/trop petite/)).toBeTruthy();
    expect(screen.getByRole("list", { name: "Légende : Ventes" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = map({ values: { AA: 100, BB: 10, SG: 3 } });
    await expectNoAxeViolations(container);
  });
});

describe("maps.css", () => {
  it("scales to its box, so it never pushes the page sideways", () => {
    expect(CSS).toMatch(/\.dc-map-svg \{[^}]*inline-size: 100%/);
    expect(CSS).toMatch(/\.dc-map-svg \{[^}]*block-size: auto/);
    expect(CSS).not.toMatch(/min-inline-size: \d{3,}px/);
  });

  it("gives every shape an outline and the active one Highlight with a wider stroke when colours are forced", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-map-shape \{[^}]*stroke: CanvasText/);
    expect(forced).toMatch(/\.dc-map-shape\[data-active\] \{[^}]*stroke: Highlight/);
    const width = (rule: string) => Number(new RegExp(`${rule} \\{[^}]*stroke-width: ([\\d.]+)`).exec(forced)?.[1]);
    expect(width("\\.dc-map-shape\\[data-active\\]")).toBeGreaterThan(width("\\.dc-map-shape") || 1);
    expect(forced).toMatch(/\.dc-map-swatch[^{]*\{[^}]*border-color: CanvasText/);
  });

  it("paints with tokens only, the active outline with the outline token", () => {
    expect(CSS).toMatch(/\.dc-map-band-1 \{[^}]*fill: var\(--dc-color-map-1\)/);
    expect(CSS).toMatch(/\.dc-map-band-5 \{[^}]*fill: var\(--dc-color-map-5\)/);
    expect(CSS).toMatch(/\.dc-map-shape-none \{[^}]*fill: var\(--dc-color-map-none\)/);
    expect(CSS).toMatch(/\.dc-map-shape\[data-active\] \{[^}]*stroke: var\(--dc-color-map-outline\)/);
    const unforced = CSS.slice(0, CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(unforced.replace(/var\(--dc-[\w-]+\)/g, "")).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl|oklch/i);
    expect(CSS).toMatch(/^@layer dc\.components/m);
  });

  it("makes table links a touch target, and the docs name the table as the path on touch and in forced colours", () => {
    expect(CSS).toMatch(/@media \(pointer: coarse\)[\s\S]*\.dc-map-table-link[^{]*\{[^}]*min-block-size: var\(--dc-touch-target\)/);
    expect(DOC).toMatch(/## Touch/);
    expect(DOC).toMatch(/table is the (touch and keyboard )?path/);
    expect(DOC).toMatch(/## Forced colours[\s\S]*table/);
    expect(DOC).toMatch(/## Departures/);
  });
});
