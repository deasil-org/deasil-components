import type { Meta, StoryObj } from "@storybook/react";
import { LineChart } from "./line-chart.tsx";
import { bucketFor, bucketSeries, type Point } from "./states.ts";

const meta = {
  title: "Charts/LineChart",
  component: LineChart,
  parameters: { layout: "padded" },
} satisfies Meta<typeof LineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const START = Date.UTC(2026, 8, 1);
const day = (offset: number) => new Date(START + offset * 86_400_000).toISOString().slice(0, 10);

// A gentle rise with a weekly rhythm, so the stories never move.
function series(days: number, base = 40): { day: string; value: number }[] {
  return Array.from({ length: days }, (_, i) => ({
    day: day(i - days + 1),
    value: Math.round(base + i * (base / days) + (i % 7 === 5 || i % 7 === 6 ? -base * 0.3 : base * 0.1)),
  }));
}

const asPoints = (rows: { day: string; value: number | null }[]): Point[] => rows.map(({ day: label, value }) => ({ label, value }));
const visitors = (value: number) => `${value.toLocaleString("en")} visitors`;
const base = { title: "Visitors per day", formatValue: visitors };

export const ThirtyDays: Story = { args: { ...base, points: asPoints(series(30)) } };
export const NinetyDays: Story = { args: { ...base, points: asPoints(series(90)) } };
export const AFewDays: Story = { args: { ...base, points: asPoints(series(6)) } };
export const WithAGap: Story = {
  args: { ...base, points: asPoints([...series(5).slice(0, 2), { day: day(-2), value: null }, ...series(5).slice(3)]) },
};
export const OneDay: Story = { args: { ...base, points: [{ label: day(0), value: 37 }] } };
export const AllZeros: Story = { args: { ...base, points: asPoints(series(10).map((row) => ({ ...row, value: 0 }))) } };
export const AYearByWeek: Story = {
  args: { ...base, title: "Visitors per week", bucket: "week", points: bucketSeries(series(364), bucketFor(364)) },
};
export const PartialDay: Story = {
  args: { ...base, points: [...asPoints(series(9)), { label: day(1), value: 12, partial: true }] },
};
export const NumbersOnly: Story = { args: { title: "Sessions", points: asPoints(series(20, 900)) } };
export const NoData: Story = { args: { ...base, points: asPoints(series(5).map((row) => ({ ...row, value: null }))) } };
export const Loading: Story = { args: { ...base, points: [], status: "loading" } };
export const Failed: Story = { args: { ...base, points: [], status: "error", onRetry: () => {} } };
export const Arriving: Story = { args: { ...base, points: asPoints(series(14)), status: "partial" } };

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: { title: "Besucherinnen und Besucher pro Tag im gewählten Zeitraum", points: asPoints(series(20, 1200)) },
};
