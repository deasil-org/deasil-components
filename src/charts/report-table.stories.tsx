import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../button/index.ts";
import { ReportTable, type ReportRow } from "./report-table.tsx";

const meta = {
  title: "Charts/ReportTable",
  component: ReportTable,
  parameters: { layout: "padded" },
} satisfies Meta<typeof ReportTable>;

export default meta;
type Story = StoryObj<typeof meta>;

const countries: ReportRow[] = [
  { value: "ca", label: "Canada", count: 1300, previous: 1000, series: 1 },
  { value: "br", label: "Brazil", count: 900, previous: 900, series: 2 },
  { value: "de", label: "Germany", count: 400, previous: 800, series: 3, tag: "Newest" },
  { value: "fr", label: "France", count: 150, previous: 0, series: 4 },
  { value: "es", label: "Spain", count: 90, previous: null, series: 5 },
];
const many: ReportRow[] = Array.from({ length: 34 }, (_, i) => ({
  value: `c${i}`,
  label: `Country ${i + 1}`,
  count: 800 - i * 20,
  previous: 700 - i * 15,
}));
const base = {
  caption: "Visitors by country",
  nameHeading: "Country",
  valueHeading: "Visitors",
  rows: countries,
  denominator: 2840,
  previousTitle: "previous 30 days",
};

export const Default: Story = { args: base };
export const WithSecondCount: Story = {
  args: { ...base, secondHeading: "New visitors", rows: countries.map((row, i) => ({ ...row, second: i === 4 ? null : Math.round(row.count / 3) })) },
};
export const WithExtraColumns: Story = {
  args: {
    ...base,
    extraColumns: [{ id: "rate", label: "Conversion rate", sortable: true }],
    rows: countries.map((row, i) => ({ ...row, extras: { rate: `${i + 2}%` }, extraSort: { rate: i + 2 } })),
  },
};
export const WithActionsAndToolbar: Story = {
  args: {
    ...base,
    actions: (row) => (
      <Button variant="plain" tone="neutral" aria-label={`Open ${row.label}`}>
        Open
      </Button>
    ),
    toolbar: <Button variant="outlined">Export</Button>,
  },
};
export const Identifiers: Story = { args: { ...base, identifiers: true, rows: countries.map((row) => ({ ...row, label: row.value + "_viewed" })) } };
export const Paged: Story = { args: { ...base, rows: many, denominator: 20000 } };
export const NoPreviousPeriod: Story = { args: { ...base, previousTitle: null } };
export const Empty: Story = { args: { ...base, rows: [] } };

export const PhoneScroll: Story = { parameters: { viewport: { defaultViewport: "mobile1" } }, args: base };
export const PhoneCards: Story = { parameters: { viewport: { defaultViewport: "mobile1" } }, args: { ...base, narrowLayout: "cards" } };
export const PhoneCardsWithActions: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: {
    ...base,
    narrowLayout: "cards",
    actions: (row) => (
      <Button variant="plain" tone="neutral" aria-label={`Open ${row.label}`}>
        Open
      </Button>
    ),
  },
};
