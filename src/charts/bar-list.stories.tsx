import type { Meta, StoryObj } from "@storybook/react";
import { BarList, type BarRow } from "./bar-list.tsx";

const meta = {
  title: "Charts/BarList",
  component: BarList,
  parameters: { layout: "padded" },
} satisfies Meta<typeof BarList>;

export default meta;
type Story = StoryObj<typeof meta>;

const sources: BarRow[] = [
  { label: "Search", value: 2104 },
  { label: "Direct", value: 1311 },
  { label: "Social", value: 604 },
  { label: "thatblog.example", value: 377 },
  { label: "Newsletter", value: 241 },
  ...Array.from({ length: 41 }, (_, i) => ({ label: `site-${i + 1}.example`, value: 6 + (i % 7) })),
];
const total = sources.reduce((sum, row) => sum + row.value, 0);
const base = { title: "Top sources", labelHeading: "Source", valueHeading: "Visitors" };

export const Long: Story = { args: { ...base, rows: sources, total, seeAll: { href: "#all", label: "See all sources" } } };
export const Short: Story = {
  args: { ...base, rows: [{ label: "Search", value: 3 }, { label: "Direct", value: 1 }], total: 4 },
};
export const WithLinks: Story = {
  args: { ...base, rows: sources.slice(0, 5).map((row) => ({ ...row, href: "#" + row.label })), total },
};
export const WithUnit: Story = {
  args: { ...base, rows: sources.slice(0, 5), total, formatValue: (value) => `${value.toLocaleString("en")} visitors` },
};
export const Bare: Story = { args: { ...base, rows: sources.slice(0, 5), total, bare: true } };
export const Empty: Story = { args: { ...base, rows: [], total: 0 } };
export const Loading: Story = { args: { ...base, rows: [], total: 0, status: "loading" } };
export const Failed: Story = { args: { ...base, rows: [], total: 0, status: "error", onRetry: () => {} } };

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: {
    title: "Besucherinnen und Besucher nach Herkunft im gewählten Zeitraum",
    labelHeading: "Herkunftsseite",
    valueHeading: "Besucher",
    rows: [{ label: "Suchmaschinenoptimierungsverzeichnis.example", value: 900 }, ...sources.slice(1, 6)],
    total,
  },
};
