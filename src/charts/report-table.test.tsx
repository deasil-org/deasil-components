import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { ReportTable, type ReportRow } from "./report-table.tsx";

const CSS = readFileSync(join(import.meta.dirname, "lists.css"), "utf8");
const draw = (ui: ReactElement, locale = "en") => render(<I18nProvider locale={locale}>{ui}</I18nProvider>);
afterEach(() => vi.unstubAllGlobals());

const ROWS: ReportRow[] = [
  { value: "ca", label: "Canada", count: 300, previous: 200 },
  { value: "br", label: "Brazil", count: 500, previous: 500 },
  { value: "de", label: "Germany", count: 100, previous: 400 },
  { value: "fr", label: "France", count: 50, previous: 0 },
  { value: "es", label: "Spain", count: 50, previous: null },
];
const base = {
  caption: "Countries",
  nameHeading: "Country",
  valueHeading: "Visitors",
  rows: ROWS,
  denominator: 1000,
  previousTitle: "previous 30 days",
};

const names = () => screen.getAllByRole("rowheader").map((cell) => cell.textContent);

describe("ReportTable", () => {
  it("lists the largest row first, with its share", () => {
    draw(<ReportTable {...base} />);
    expect(names()).toEqual(["Brazil", "Canada", "Germany", "France", "Spain"]);
    const brazil = screen.getByRole("row", { name: /Brazil/ });
    expect(within(brazil).getByText("50%")).toBeInTheDocument();
  });

  it("sorts by a header, and back", async () => {
    draw(<ReportTable {...base} />);
    await userEvent.click(screen.getByRole("columnheader", { name: /Country/ }));
    expect(names()).toEqual(["Brazil", "Canada", "France", "Germany", "Spain"]);
    await userEvent.click(screen.getByRole("columnheader", { name: /Country/ }));
    expect(names()).toEqual(["Spain", "Germany", "France", "Canada", "Brazil"]);
  });

  it("says each change in words as well as an arrow", () => {
    draw(<ReportTable {...base} />);
    expect(screen.getByText("Up 50% on previous 30 days")).toBeInTheDocument();
    expect(screen.getByText("Down 75% on previous 30 days")).toBeInTheDocument();
    expect(screen.getByText("Unchanged on previous 30 days")).toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByText("New: nothing counted in previous 30 days")).toBeInTheDocument();
    expect(screen.getByText("No comparison available")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: /vs previous 30 days/ })).toBeInTheDocument();
  });

  it("leaves the change column out without a previous period", () => {
    draw(<ReportTable {...base} previousTitle={null} />);
    expect(screen.queryByRole("columnheader", { name: /vs/ })).toBeNull();
  });

  it("writes counts for the active language, or with formatValue", () => {
    const one = (count: number): ReportRow[] => [{ value: "a", label: "A", count, previous: null }];
    const { unmount } = draw(<ReportTable {...base} rows={one(12345)} denominator={12345} />, "de");
    expect(screen.getByText("12.345")).toBeInTheDocument();
    unmount();
    draw(<ReportTable {...base} rows={one(7)} denominator={7} formatValue={(n) => `${n} v.`} />);
    expect(screen.getByText("7 v.")).toBeInTheDocument();
  });

  it("shows a second count, and a worded dash when it is not known", () => {
    const rows: ReportRow[] = [
      { value: "a", label: "A", count: 9, previous: null, second: 4 },
      { value: "b", label: "B", count: 8, previous: null, second: null },
    ];
    draw(<ReportTable {...base} secondHeading="New" rows={rows} denominator={17} />);
    expect(screen.getByText("4")).toBeInTheDocument();
    expect(screen.getByText("Not known")).toBeInTheDocument();
  });

  it("fills extra columns from each row and sorts them", async () => {
    const rows: ReportRow[] = [
      { value: "a", label: "A", count: 9, previous: null, extras: { rate: "10%" }, extraSort: { rate: 10 } },
      { value: "b", label: "B", count: 8, previous: null, extras: { rate: "30%" }, extraSort: { rate: 30 } },
      { value: "c", label: "C", count: 7, previous: null },
    ];
    draw(<ReportTable {...base} extraColumns={[{ id: "rate", label: "Rate", sortable: true }]} rows={rows} denominator={24} />);
    expect(screen.getByText("30%")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("columnheader", { name: /Rate/ }));
    expect(names()).toEqual(["C", "A", "B"]);
  });

  it("links a name, shows a tag, and paints a series swatch from a token", () => {
    const rows: ReportRow[] = [{ value: "a", label: "A", count: 9, previous: null, href: "/a", tag: "Newest", series: 2 }];
    const { container } = draw(<ReportTable {...base} rows={rows} denominator={9} />);
    expect(screen.getByRole("link", { name: "A" })).toHaveAttribute("href", "/a");
    // A class of its own, so a product's rule for its own links can leave it out.
    expect(screen.getByRole("link", { name: "A" })).toHaveClass("dc-report-link");
    expect(screen.getByText("Newest")).toBeInTheDocument();
    expect((container.querySelector(".dc-report-swatch") as HTMLElement).style.background).toBe("var(--dc-color-chart-2)");
  });

  it("sets an identifier in monospace whether or not it is a link", () => {
    const rows: ReportRow[] = [
      { value: "a", label: "plain_event", count: 9, previous: null },
      { value: "b", label: "linked_event", count: 8, previous: null, href: "/b" },
    ];
    const { container } = draw(<ReportTable {...base} rows={rows} denominator={17} identifiers />);
    const mono = [...container.querySelectorAll(".dc-report-mono")].map((el) => el.textContent);
    expect(mono).toEqual(["plain_event", "linked_event"]);
  });

  it("sorts rows new on the previous period as the largest change", async () => {
    const rows: ReportRow[] = [
      { value: "a", label: "Up", count: 300, previous: 100 },
      { value: "b", label: "NewB", count: 10, previous: 0 },
      { value: "c", label: "NewA", count: 20, previous: 0 },
      { value: "d", label: "Down", count: 50, previous: 100 },
    ];
    draw(<ReportTable {...base} rows={rows} denominator={380} />);
    const header = () => screen.getByRole("columnheader", { name: /vs previous/ });
    await userEvent.click(header());
    expect(names()).toEqual(["Down", "Up", "NewA", "NewB"]);
    await userEvent.click(header());
    expect(names()).toEqual(["NewA", "NewB", "Up", "Down"]);
  });

  it("underlines a name link at rest", () => {
    expect(CSS).toMatch(/\.dc-report-name a \{[^}]*text-decoration-line: underline/);
    expect(CSS).toMatch(/\.dc-report-name a \{[^}]*text-decoration-color: var\(--dc-color-border-strong\)/);
    expect(CSS).toMatch(/\.dc-report-name a:hover,[^{]*\.dc-report-name a:focus-visible \{[^}]*text-decoration-color: currentColor/);
  });

  it("gives every row the product's own actions through a slot", () => {
    draw(<ReportTable {...base} actions={(row) => <button type="button">Open {row.label}</button>} />);
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open Brazil" })).toBeInTheDocument();
  });

  it("puts a toolbar slot after the table", () => {
    draw(<ReportTable {...base} toolbar={<a href="/x.csv">Export</a>} />);
    expect(screen.getByRole("link", { name: "Export" })).toBeInTheDocument();
  });

  it("pages a long table, and starts again from page one on a new order", async () => {
    const many: ReportRow[] = Array.from({ length: 20 }, (_, i) => ({
      value: `r${i}`,
      label: `Row ${String(i).padStart(2, "0")}`,
      count: 100 - i,
      previous: null,
    }));
    draw(<ReportTable {...base} rows={many} denominator={2000} />);
    expect(names()).toHaveLength(15);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(names()).toHaveLength(5);
    expect(screen.getByRole("navigation", { name: "Pages of Countries" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("columnheader", { name: /Country/ }));
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("follows narrowLayout through Table, scrolling by default and as cards on request", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }));
    const { unmount } = draw(<ReportTable {...base} />);
    expect(screen.getByRole("grid")).toBeInTheDocument();
    unmount();
    draw(<ReportTable {...base} narrowLayout="cards" />);
    expect(screen.queryByRole("grid")).toBeNull();
    expect(screen.getByRole("list", { name: "Countries" })).toBeInTheDocument();
  });

  it("draws share bars with tokens, and with system colours when forced", () => {
    expect(CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-report-track \{[^}]*border: [^;]*CanvasText/);
    expect(forced).toMatch(/\.dc-report-bar \{[^}]*background: CanvasText/);
    expect(forced).toMatch(/\.dc-report-swatch \{[^}]*border: [^;]*CanvasText/);
  });

  it("passes axe", async () => {
    const { container } = draw(<ReportTable {...base} toolbar={<a href="/x">Export</a>} />);
    await expectNoAxeViolations(container);
  });
});
