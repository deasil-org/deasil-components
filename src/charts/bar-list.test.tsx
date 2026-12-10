import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { BarList, type BarRow } from "./bar-list.tsx";

const CSS = readFileSync(join(import.meta.dirname, "lists.css"), "utf8");
const draw = (ui: ReactElement, locale = "en") => render(<I18nProvider locale={locale}>{ui}</I18nProvider>);

const ROWS: BarRow[] = [
  { label: "Search", value: 2104 },
  { label: "Direct", value: 1311 },
  { label: "Social", value: 604 },
  { label: "Blog", value: 377 },
  { label: "Newsletter", value: 241 },
  { label: "Other site one", value: 6 },
  { label: "Other site two", value: 4 },
];
const TOTAL = 4647;
const base = { title: "Top sources", labelHeading: "Source", valueHeading: "Visitors" };

const bodyRows = (container: HTMLElement) => [...container.querySelectorAll("tbody tr")];
const cells = (row: Element) => [...row.children].map((cell) => cell.textContent);

describe("BarList", () => {
  it("shows the top five and folds the rest into one Others row", () => {
    const { container } = draw(<BarList {...base} rows={ROWS} total={TOTAL} />);
    const rows = bodyRows(container);
    expect(rows).toHaveLength(6);
    expect(cells(rows[0]!)).toEqual(["Search", "2,104", "45%"]);
    expect(cells(rows[5]!)).toEqual(["Others", "10", "<1%"]);
  });

  it("adds rows the caller left out to Others", () => {
    const { container } = draw(<BarList {...base} rows={ROWS.slice(0, 5)} total={TOTAL} rest={{ rows: 30, value: 90 }} />);
    expect(cells(bodyRows(container)[5]!)).toEqual(["Others", "90", "2%"]);
  });

  it("reads shares as counts when the total is small", () => {
    const { container } = draw(<BarList {...base} rows={[{ label: "Search", value: 3 }, { label: "Direct", value: 1 }]} total={4} />);
    expect(cells(bodyRows(container)[0]!)[2]).toBe("3 of 4");
  });

  it("sizes each bar against the largest row and hides the bars from assistive technology", () => {
    const { container } = draw(<BarList {...base} rows={ROWS.slice(0, 2)} total={TOTAL} />);
    const bars = [...container.querySelectorAll<HTMLElement>(".dc-bar-list-bar")];
    // Compared as numbers: the style serializes a percentage to six significant
    // digits, as browsers do (jsdom from 31), so "62.3099%", not the full float.
    const sizes = bars.map((bar) => bar.style.inlineSize);
    expect(sizes.every((size) => size.endsWith("%"))).toBe(true);
    expect(parseFloat(sizes[0]!)).toBe(100);
    expect(parseFloat(sizes[1]!)).toBeCloseTo((1311 / 2104) * 100, 3);
    for (const bar of bars) expect(bar.closest(".dc-bar-list-track")).toHaveAttribute("aria-hidden", "true");
  });

  it("writes values with formatValue, and by default for the active language", () => {
    const { unmount } = draw(<BarList {...base} rows={ROWS.slice(0, 1)} total={TOTAL} formatValue={(n) => `${n} v.`} />);
    expect(screen.getByText("2104 v.")).toBeInTheDocument();
    unmount();
    draw(<BarList {...base} rows={ROWS.slice(0, 1)} total={TOTAL} />, "de");
    expect(screen.getByText("2.104")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Anteil" })).toBeInTheDocument();
  });

  it("makes a row's label a link when it has an href", () => {
    draw(<BarList {...base} rows={[{ label: "Search", value: 5, href: "/g" }]} total={5} />);
    expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute("href", "/g");
    // A class of its own, so a product's rule for its own links can leave it out.
    expect(screen.getByRole("link", { name: "Search" })).toHaveClass("dc-bar-list-link");
  });

  it("puts a link to the whole report after the list", () => {
    draw(<BarList {...base} rows={ROWS.slice(0, 2)} total={TOTAL} seeAll={{ href: "/all", label: "See all sources" }} />);
    expect(screen.getByRole("link", { name: "See all sources" })).toHaveAttribute("href", "/all");
    expect(screen.getByRole("link", { name: "See all sources" })).toHaveClass("dc-bar-list-more-link");
  });

  it("offers the same numbers as a table without bars", async () => {
    const { container } = draw(<BarList {...base} rows={ROWS.slice(0, 2)} total={TOTAL} />);
    await userEvent.click(screen.getByRole("button", { name: "Show Top sources as a table" }));
    expect(container.querySelector(".dc-bar-list-bar")).toBeNull();
    expect(within(screen.getByRole("region", { name: "Top sources, Table" })).getByText("Search")).toBeInTheDocument();
  });

  it("shows the empty state instead of an empty list, unless bare", () => {
    const { container, unmount } = draw(<BarList {...base} rows={[]} total={0} />);
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(container.querySelector("table")).toBeNull();
    unmount();
    const bare = draw(<BarList {...base} rows={[]} total={0} bare />);
    expect(bare.container.querySelector("table")).not.toBeNull();
  });

  it("replaces the list while loading or after an error", () => {
    const { container, unmount } = draw(<BarList {...base} rows={[]} total={0} status="loading" />);
    expect(container.querySelector("table")).toBeNull();
    expect(screen.getByText("Loading")).toBeInTheDocument();
    unmount();
    draw(<BarList {...base} rows={[]} total={0} status="error" />);
    expect(screen.getByRole("alert")).toHaveTextContent("This could not be loaded.");
  });

  it("renders only the table when bare", () => {
    const { container } = draw(<BarList {...base} rows={ROWS} total={TOTAL} bare />);
    expect(container.querySelector("section")).toBeNull();
    expect(container.querySelector("table.dc-bar-list")).not.toBeNull();
  });

  it("uses tokens only and no hard-coded colours in its stylesheet", () => {
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });

  it("underlines its links at rest, and shows the text colour on hover and focus", () => {
    expect(CSS).toMatch(/\.dc-bar-list a,[^{]*\{[^}]*text-decoration-line: underline/);
    expect(CSS).toMatch(/\.dc-bar-list a,[^{]*\{[^}]*text-decoration-color: var\(--dc-color-border-strong\)/);
    expect(CSS).toMatch(/\.dc-bar-list a,[^{]*\{[^}]*text-underline-offset: 0\.2em/);
    expect(CSS).toMatch(/\.dc-bar-list a:hover,[^{]*\.dc-bar-list a:focus-visible[^{]*\{[^}]*text-decoration-color: currentColor/);
  });

  it("draws every bar and track with system colours when colours are forced", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-bar-list-track[^{]*\{[^}]*border: [^;]*CanvasText/);
    expect(forced).toMatch(/\.dc-bar-list-bar[^{]*\{[^}]*background: CanvasText/);
  });

  it("passes axe", async () => {
    const { container } = draw(<BarList {...base} rows={ROWS} total={TOTAL} seeAll={{ href: "/all", label: "See all" }} />);
    await expectNoAxeViolations(container);
  });
});
