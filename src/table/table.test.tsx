import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Pagination, Table, usePages, type TableProps, type TableSort } from "./index.ts";

const COLUMNS = [
  { id: "page", label: "Page", sortable: true },
  { id: "views", label: "Views", numeric: true, sortable: true },
  { id: "share", label: "Share", numeric: true },
];
const ROWS = [
  { id: "home", page: "/home", views: 120, share: "40%" },
  { id: "pricing", page: "/pricing", views: 90, share: "30%" },
  { id: "docs", page: "/docs", views: 60, share: "20%" },
];
type Row = (typeof ROWS)[number];

const css = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
const TABLE_CSS = css("table.css");
const PAGINATION_CSS = css("pagination.css");

function mockMedia(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}
afterEach(() => vi.unstubAllGlobals());

function Demo(props: Partial<TableProps<Row>>) {
  const [sort, setSort] = useState<TableSort | undefined>();
  return (
    <Table<Row>
      caption="Top pages"
      columns={COLUMNS}
      rows={ROWS}
      rowKey={(row) => row.id}
      cell={(row, column) => String(row[column as keyof Row])}
      sort={sort}
      onSortChange={setSort}
      {...props}
    />
  );
}

/** The declarations block of the first rule whose selector is exactly `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = TABLE_CSS.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  if (body === undefined) throw new Error(`no rule for ${selector}`);
  return body;
}

/** The declarations of every rule whose selector is exactly `selector`, together. */
function rules(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return [...TABLE_CSS.matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, "g"))].map((m) => m[1]).join("\n");
}

describe("Table", () => {
  it("is a grid named by its caption, with the first column as each row's header", () => {
    render(<Demo />);
    const table = screen.getByRole("grid", { name: "Top pages" });
    expect(within(table).getAllByRole("row")).toHaveLength(4);
    expect(within(table).getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual([
      "/home",
      "/pricing",
      "/docs",
    ]);
  });

  it("sorting toggles aria-sort on the column header, in both directions", async () => {
    const user = userEvent.setup();
    render(<Demo />);
    const views = screen.getByRole("columnheader", { name: "Views" });
    expect(views).not.toHaveAttribute("aria-sort", "ascending");
    await user.click(views);
    expect(views).toHaveAttribute("aria-sort", "ascending");
    await user.click(views);
    expect(views).toHaveAttribute("aria-sort", "descending");
    // Another column takes over, and the first goes back to unsorted.
    await user.click(screen.getByRole("columnheader", { name: "Page" }));
    expect(screen.getByRole("columnheader", { name: "Page" })).toHaveAttribute("aria-sort", "ascending");
    expect(views).not.toHaveAttribute("aria-sort", "ascending");
    expect(views).not.toHaveAttribute("aria-sort", "descending");
  });

  it("sorts from the keyboard", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(<Demo onSortChange={onSortChange} />);
    // The scroll box takes the first stop, then focus enters the table at its first row.
    await user.tab();
    expect(screen.getByRole("region", { name: "Top pages" })).toHaveFocus();
    await user.tab();
    await user.keyboard("{ArrowUp}{Enter}");
    expect(onSortChange).toHaveBeenCalledWith({ column: "page", direction: "ascending" });
  });

  it("draws the sort arrow as an icon, not as text", () => {
    render(<Demo sort={{ column: "views", direction: "descending" }} />);
    const header = screen.getByRole("columnheader", { name: "Views" });
    expect(header.querySelector("svg.dc-icon")).not.toBeNull();
    expect(header.textContent).toBe("Views");
  });

  it("shows no data through renderEmptyState", () => {
    render(<Demo rows={[]} />);
    expect(screen.getByText("No data")).toBeInTheDocument();
  });

  it("says no data in the active language", () => {
    render(
      <I18nProvider locale="de">
        <Demo rows={[]} />
      </I18nProvider>,
    );
    expect(screen.getByText("Keine Daten")).toBeInTheDocument();
  });

  it("keeps the table in its own focusable, labelled scroll container", () => {
    render(<Demo />);
    const region = screen.getByRole("region", { name: "Top pages" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("dc-table-scroll");
    expect(region).toContainElement(screen.getByRole("grid"));
  });

  it("exposes the layout and the sticky header as data attributes", () => {
    const { rerender } = render(<Demo />);
    const grid = () => screen.getByRole("grid");
    expect(grid()).toHaveAttribute("data-sticky-header");
    expect(grid().closest(".dc-table-wrap")).toHaveAttribute("data-layout", "scroll");
    rerender(<Demo stickyHeader={false} />);
    expect(grid()).not.toHaveAttribute("data-sticky-header");
  });

  it("selects rows with checkboxes, and every row at once", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Demo selectionMode="multiple" onSelectionChange={onSelectionChange} />);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(4);
    await user.click(boxes[1]!);
    expect(screen.getAllByRole("row")[1]).toHaveAttribute("aria-selected", "true");
    expect([...onSelectionChange.mock.lastCall![0]]).toEqual(["home"]);
    await user.click(boxes[0]!);
    expect(onSelectionChange.mock.lastCall![0]).toBe("all");
    expect(screen.getAllByRole("row", { selected: true })).toHaveLength(3);
  });

  it("selects one row in single mode, with no select-all box", async () => {
    const user = userEvent.setup();
    render(<Demo selectionMode="single" />);
    expect(screen.getAllByRole("checkbox")).toHaveLength(3);
    await user.click(screen.getAllByRole("checkbox")[0]!);
    await user.click(screen.getAllByRole("checkbox")[1]!);
    expect(screen.getAllByRole("row", { selected: true })).toHaveLength(1);
  });

  it("passes axe, plain and selectable", async () => {
    const { container } = render(<Demo selectionMode="multiple" />);
    await expectNoAxeViolations(container);
  });

  describe("cards layout", () => {
    it("renders the table, not cards, at desktop width", () => {
      mockMedia(false);
      render(<Demo narrowLayout="cards" />);
      expect(screen.getByRole("grid")).toBeInTheDocument();
      expect(screen.queryByRole("list")).toBeNull();
    });

    it("cards layout at phone width keeps every cell's column name", () => {
      mockMedia(true);
      render(<Demo narrowLayout="cards" />);
      expect(screen.queryByRole("grid")).toBeNull();
      const list = screen.getByRole("list", { name: "Top pages" });
      const cards = within(list).getAllByRole("listitem");
      expect(cards).toHaveLength(3);
      for (const [index, card] of cards.entries()) {
        const terms = [...card.querySelectorAll("dt")].map((term) => term.textContent);
        expect(terms).toEqual(["Page", "Views", "Share"]);
        const values = [...card.querySelectorAll("dd")].map((value) => value.textContent);
        expect(values).toEqual([ROWS[index]!.page, String(ROWS[index]!.views), ROWS[index]!.share]);
        // Each value is the definition of the term before it.
        for (const term of card.querySelectorAll("dt")) {
          expect(term.nextElementSibling?.tagName).toBe("DD");
        }
      }
    });

    it("scroll layout stays a table at phone width", () => {
      mockMedia(true);
      render(<Demo />);
      expect(screen.getByRole("grid")).toBeInTheDocument();
    });

    it("names each card's checkbox after its first column, or a row label", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      const { rerender } = render(
        <Demo narrowLayout="cards" selectionMode="multiple" onSelectionChange={onSelectionChange} />,
      );
      await user.click(screen.getByRole("checkbox", { name: "Select /pricing" }));
      expect([...onSelectionChange.mock.lastCall![0]]).toEqual(["pricing"]);
      expect(screen.getByRole("checkbox", { name: "Select /pricing" })).toBeChecked();
      rerender(
        <Demo
          narrowLayout="cards"
          selectionMode="multiple"
          rowLabel={(row) => `page ${row.page.slice(1)}`}
        />,
      );
      expect(screen.getByRole("checkbox", { name: "Select page docs" })).toBeInTheDocument();
    });

    it("falls back to the row position, never the key, when the first cell has no text", () => {
      mockMedia(true);
      render(
        <Demo
          narrowLayout="cards"
          selectionMode="multiple"
          cell={(row, column) => (column === "page" ? <b /> : String(row[column as keyof Row]))}
        />,
      );
      expect(screen.getByRole("checkbox", { name: "Select 3" })).toBeInTheDocument();
      expect(screen.queryByRole("checkbox", { name: /docs|home|pricing/ })).toBeNull();
    });

    it("names a checkbox after a strong first cell", () => {
      mockMedia(true);
      render(
        <Demo
          narrowLayout="cards"
          selectionMode="multiple"
          cell={(row, column) => (column === "page" ? <strong>Ada</strong> : String(row[column as keyof Row]))}
        />,
      );
      expect(screen.getAllByRole("checkbox", { name: /Ada/ }).length).toBe(3);
    });

    it("keeps the cards a list for Safari, which drops the semantics of list-style: none", () => {
      mockMedia(true);
      render(<Demo narrowLayout="cards" />);
      expect(screen.getByRole("list", { name: "Top pages" })).toHaveAttribute("role", "list");
    });

    it("keeps select all above the cards", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(<Demo narrowLayout="cards" selectionMode="multiple" />);
      await user.click(screen.getByRole("checkbox", { name: "Select all" }));
      for (const box of screen.getAllByRole("checkbox")) expect(box).toBeChecked();
    });

    it("keeps selection when the screen changes from table to cards", () => {
      mockMedia(false);
      const props = { narrowLayout: "cards", selectionMode: "multiple", defaultSelectedKeys: new Set(["docs"]) } as const;
      const { rerender } = render(<Demo {...props} />);
      expect(screen.getAllByRole("row", { selected: true })).toHaveLength(1);
      mockMedia(true);
      rerender(<Demo {...props} />);
      expect(screen.getByRole("checkbox", { name: "Select /docs" })).toBeChecked();
    });

    it("sorts from a Select of the sortable columns and a direction toggle", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      const onSortChange = vi.fn();
      render(
        <Demo narrowLayout="cards" onSortChange={onSortChange} sort={{ column: "views", direction: "ascending" }} />,
      );
      const toggle = screen.getByRole("button", { name: "Descending" });
      expect(toggle).toHaveAttribute("aria-pressed", "false");
      await user.click(toggle);
      expect(onSortChange).toHaveBeenCalledWith({ column: "views", direction: "descending" });
      await user.click(screen.getByRole("button", { name: /Sort by/ }));
      expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Page", "Views"]);
      await user.click(screen.getByRole("option", { name: "Page" }));
      expect(onSortChange).toHaveBeenLastCalledWith({ column: "page", direction: "ascending" });
    });

    it("has no sort control when no column sorts", () => {
      mockMedia(true);
      render(<Demo narrowLayout="cards" columns={COLUMNS.map((column) => ({ ...column, sortable: false }))} />);
      expect(screen.queryByRole("button", { name: "Descending" })).toBeNull();
    });

    it("says no data in cards too", () => {
      mockMedia(true);
      render(<Demo narrowLayout="cards" rows={[]} />);
      expect(screen.getByText("No data")).toBeInTheDocument();
    });

    it("localizes the select and sort words", () => {
      mockMedia(true);
      render(
        <I18nProvider locale="fr">
          <Demo narrowLayout="cards" selectionMode="multiple" />
        </I18nProvider>,
      );
      expect(screen.getByRole("checkbox", { name: "Tout sélectionner" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Décroissant" })).toBeInTheDocument();
    });

    it("passes axe", async () => {
      mockMedia(true);
      const { container } = render(<Demo narrowLayout="cards" selectionMode="multiple" />);
      await expectNoAxeViolations(container);
    });
  });
});

describe("table styles", () => {
  it("makes the scroll container the only thing that scrolls sideways", () => {
    const scroll = rule(".dc-table-scroll");
    expect(scroll).toMatch(/overflow-x:\s*auto/);
    expect(scroll).toMatch(/max-inline-size:\s*100%/);
    expect(TABLE_CSS.match(/overflow-x/g)).toHaveLength(1);
  });

  it("fixes the first column and keeps the corner above both the column and the header", () => {
    expect(rule(".dc-table-cell[data-row-header]")).toMatch(/position:\s*sticky/);
    expect(rule(".dc-table-column[data-row-header]")).toMatch(/position:\s*sticky/);
    const zIndex = (selector: string) => Number(rule(selector).match(/z-index:\s*(\d+)/)?.[1]);
    const corner = zIndex(".dc-table[data-sticky-header] .dc-table-column[data-row-header]");
    expect(corner).toBeGreaterThan(zIndex(".dc-table[data-sticky-header] .dc-table-column"));
    expect(corner).toBeGreaterThan(zIndex(".dc-table-cell[data-row-header]"));
  });

  // A table on a raised card, or any surface but the page, shows that surface
  // rather than a band of the page colour.
  it("leaves its plain cells unpainted, so a table shows the surface it sits on", () => {
    expect(rule(".dc-table-cell")).not.toMatch(/background/);
    expect(rule(".dc-table-column")).not.toMatch(/background/);
  });

  it("paints the cells that stay put while the rest scrolls under them", () => {
    for (const selector of [
      ".dc-table-cell[data-row-header]",
      ".dc-table-column[data-row-header]",
      ".dc-table-select",
      ".dc-table[data-sticky-header] .dc-table-column",
    ]) {
      expect(rules(selector), selector).toMatch(/background:\s*var\(--dc-color-surface\)/);
    }
  });

  it("sticks the header only while stickyHeader is on", () => {
    expect(rule(".dc-table[data-sticky-header] .dc-table-column")).toMatch(/position:\s*sticky/);
    expect(rule(".dc-table[data-sticky-header] .dc-table-column")).toMatch(/inset-block-start:\s*0/);
  });

  it("reaches the touch target under a coarse pointer", () => {
    const coarse = TABLE_CSS.slice(TABLE_CSS.indexOf("@media (pointer: coarse)"));
    expect(coarse).toContain("--dc-touch-target");
  });

  it("uses system colours for the selected row and the focus ring in forced colours", () => {
    const forced = TABLE_CSS.slice(TABLE_CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/Highlight/);
    expect(forced).toMatch(/HighlightText/);
    expect(forced).toMatch(/CanvasText/);
  });

  it("never turns the table into blocks, which would strip its semantics", () => {
    expect(TABLE_CSS).not.toMatch(/display:\s*block/);
  });
});

function Paged({ count = 40 }: { count?: number }) {
  const rows = Array.from({ length: count }, (_, index) => index);
  const pages = usePages(rows, 15);
  return (
    <>
      <p data-testid="rows">{pages.rows.join(",")}</p>
      <Pagination aria-label="Pages" {...pages} />
    </>
  );
}

describe("Pagination", () => {
  it("shows one page of rows and where the page is", async () => {
    const user = userEvent.setup();
    render(<Paged />);
    expect(screen.getByTestId("rows").textContent?.split(",")).toHaveLength(15);
    const nav = screen.getByRole("navigation", { name: "Pages" });
    expect(within(nav).getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous page" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(within(nav).getByText("Page 2 of 3")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next page" }));
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(screen.getByTestId("rows").textContent).toBe("30,31,32,33,34,35,36,37,38,39");
  });

  it("renders nothing when every row fits on one page", () => {
    render(<Paged count={10} />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("takes its words from the active language", () => {
    render(
      <I18nProvider locale="de">
        <Paged />
      </I18nProvider>,
    );
    expect(screen.getByText("Seite 1 von 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nächste Seite" })).toBeInTheDocument();
  });

  it("announces the page politely", () => {
    render(<Paged />);
    expect(screen.getByText("Page 1 of 3")).toHaveAttribute("aria-live", "polite");
  });

  it("clamps a page past the end after the rows shrink", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Paged count={40} />);
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("button", { name: "Next page" }));
    rerender(<Paged count={20} />);
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });

  it("passes axe", async () => {
    const { container } = render(<Paged />);
    await expectNoAxeViolations(container);
  });

  it("wraps on a narrow screen and flips its chevrons for right-to-left", () => {
    expect(PAGINATION_CSS).toMatch(/\.dc-pagination\s*\{[^}]*flex-wrap:\s*wrap/);
    expect(PAGINATION_CSS).toMatch(/:dir\(rtl\)/);
  });
});

describe("usePages", () => {
  it("reports its page size and takes the way to another page as onPageChange", () => {
    const rows = Array.from({ length: 40 }, (_, index) => index);
    function Probe() {
      const pages = usePages(rows, 15);
      return <p data-testid="probe">{`${pages.pageSize}:${typeof pages.onPageChange}:${"size" in pages}:${"setPage" in pages}`}</p>;
    }
    render(<Probe />);
    expect(screen.getByTestId("probe")).toHaveTextContent("15:function:false:false");
  });
});
