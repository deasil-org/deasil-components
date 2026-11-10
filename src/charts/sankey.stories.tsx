import type { Meta, StoryObj } from "@storybook/react";
import { Sankey } from "./sankey.tsx";
import type { Flow, FlowColumn } from "./sankey-layout.ts";

const meta = {
  title: "Charts/Sankey",
  component: Sankey,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Sankey>;

export default meta;
type Story = StoryObj<typeof meta>;

function column(index: number, steps: [string, number, boolean?][], other = 0, ended = 0): FlowColumn {
  return {
    index,
    total: steps.reduce((sum, [, value]) => sum + value, 0) + other,
    steps: steps.map(([step, value, chosen]) => ({ step, value, chosen: chosen ?? false })),
    other,
    ended,
  };
}

const FLOW: Flow = {
  total: 1000,
  columns: [
    column(1, [["/", 1000]], 0, 180),
    column(2, [["/pricing", 420, true], ["/docs", 210], ["/blog/a-rather-long-post-title-that-will-not-fit", 90]], 100, 0),
    column(3, [["/signup", 260], ["/docs/install", 120]], 30, 130),
  ],
  moves: [
    { from: { column: 1, step: "/" }, to: { column: 2, step: "/pricing" }, value: 420 },
    { from: { column: 1, step: "/" }, to: { column: 2, step: "/docs" }, value: 210 },
    { from: { column: 1, step: "/" }, to: { column: 2, step: "/blog/a-rather-long-post-title-that-will-not-fit" }, value: 90 },
    { from: { column: 1, step: "/" }, to: { column: 2, step: null }, value: 100 },
    { from: { column: 2, step: "/pricing" }, to: { column: 3, step: "/signup" }, value: 260 },
    { from: { column: 2, step: "/docs" }, to: { column: 3, step: "/docs/install" }, value: 120 },
    { from: { column: 2, step: "/pricing" }, to: { column: 3, step: null }, value: 30 },
  ],
};

const href = (column: number, step: string) => `#column-${column}-${encodeURIComponent(step)}`;
const visits = (value: number) => `${value.toLocaleString("en")} visits`;
const explain = (node: { kind: string }) =>
  node.kind === "other" ? "The steps past the six most common here." : node.kind === "drop" ? "Ended at the step before." : undefined;
const base = { title: "Paths through the site", flow: FLOW, nodeHref: href, formatValue: visits, explain };

export const Bars: Story = { args: base };
export const Cards: Story = { args: { ...base, view: "cards" } };
export const ReadBackward: Story = {
  args: {
    ...base,
    direction: "backward",
    flow: {
      total: 400,
      columns: [column(1, [["/", 300]], 0, 300), column(2, [["/pricing", 400, true]], 0, 100), column(3, [["/signup", 400]])],
      moves: [{ from: { column: 1, step: "/" }, to: { column: 2, step: "/pricing" }, value: 300 }, { from: { column: 2, step: "/pricing" }, to: { column: 3, step: "/signup" }, value: 400 }],
    },
  },
};
export const NothingChosen: Story = {
  args: { ...base, flow: { ...FLOW, columns: FLOW.columns.map((each) => ({ ...each, steps: each.steps.map((step) => ({ ...step, chosen: false })) })) } },
};
export const WithoutLinks: Story = { args: { title: "Paths through the site", flow: FLOW } };
export const NoData: Story = { args: { ...base, flow: { total: 0, columns: [], moves: [] } } };
export const Loading: Story = { args: { ...base, status: "loading" } };
export const Failed: Story = { args: { ...base, status: "error", onRetry: () => {} } };

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: { ...base, title: "Wege der Besucherinnen und Besucher durch die Website" },
};
