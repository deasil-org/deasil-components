import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Pagination, Table, usePages, type TableColumn, type TableSort } from "./index.ts";

const meta = {
  title: "Table and Pagination",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

interface Page {
  id: string;
  path: string;
  views: number;
  visitors: number;
  bounce: string;
  source: string;
}

const COLUMNS: TableColumn[] = [
  { id: "path", label: "Page", sortable: true },
  { id: "views", label: "Views", numeric: true, sortable: true },
  { id: "visitors", label: "Visitors", numeric: true, sortable: true },
  { id: "bounce", label: "Bounce rate", numeric: true },
  { id: "source", label: "Top source" },
];

const PAGES: Page[] = Array.from({ length: 40 }, (_, index) => ({
  id: `page-${index}`,
  path: `/guides/topic-${index + 1}`,
  views: 4000 - index * 83,
  visitors: 2600 - index * 47,
  bounce: `${30 + (index % 9) * 4}%`,
  source: ["Search", "Direct", "Newsletter", "Social"][index % 4] ?? "Direct",
}));

function Demo({ rows = PAGES.slice(0, 8), ...props }: Partial<React.ComponentProps<typeof Table<Page>>>) {
  const [sort, setSort] = useState<TableSort | undefined>({ column: "views", direction: "descending" });
  const sorted = sort
    ? [...rows].sort((a, b) => {
        const key = sort.column as keyof Page;
        const order = a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0;
        return sort.direction === "ascending" ? order : -order;
      })
    : rows;
  return (
    <Table<Page>
      caption="Top pages"
      columns={COLUMNS}
      rows={sorted}
      rowKey={(row) => row.id}
      cell={(row, column) => (column === "views" || column === "visitors" ? row[column].toLocaleString("en") : row[column as keyof Page])}
      sort={sort}
      onSortChange={setSort}
      {...props}
    />
  );
}

export const TableBasics: Story = {
  render: () => <Demo />,
};

export const Selection: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--dc-space-6)" }}>
      <Demo caption="Choose several pages" selectionMode="multiple" defaultSelectedKeys={new Set(["page-1"])} />
      <Demo caption="Choose one page" selectionMode="single" defaultSelectedKeys={new Set(["page-2"])} />
    </div>
  ),
};

export const StickyHeader: Story = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--dc-space-6)" }}>
      <Demo caption="Header stays in view" rows={PAGES.slice(0, 20)} selectionMode="multiple" className="story-table-short" />
      <Demo caption="Header scrolls away" rows={PAGES.slice(0, 20)} stickyHeader={false} className="story-table-short" />
      <style>{".story-table-short { max-block-size: 16rem; }"}</style>
    </div>
  ),
};

export const Empty: Story = {
  render: () => <Demo caption="Nothing yet" rows={[]} />,
};

export const NarrowScroll: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Demo caption="Scrolls inside its own box" selectionMode="multiple" />
  ),
};

export const NarrowCards: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Demo caption="Cards on a phone" narrowLayout="cards" selectionMode="multiple" defaultSelectedKeys={new Set(["page-1"])} />
  ),
};

function Paged() {
  const pages = usePages(PAGES, 8);
  return (
    <div>
      <Demo caption="Paged pages" rows={pages.rows} />
      <Pagination aria-label="Pages of results" {...pages} />
    </div>
  );
}

export const WithPagination: Story = {
  render: () => <Paged />,
};

export const PaginationPhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <Paged />,
};
