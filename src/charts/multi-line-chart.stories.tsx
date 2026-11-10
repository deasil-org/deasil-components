import type { Meta, StoryObj } from "@storybook/react";
import { MultiLineChart, type MultiSeries } from "./multi-line-chart.tsx";

const meta = {
  title: "Charts/MultiLineChart",
  component: MultiLineChart,
  parameters: { layout: "padded" },
} satisfies Meta<typeof MultiLineChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const START = Date.UTC(2026, 8, 20);
const day = (offset: number) => new Date(START + offset * 86_400_000).toISOString().slice(0, 10);

const COUNTRIES = ["United States", "Canada", "United Kingdom", "Germany", "Brazil"];

// A weekly rhythm per line, so the stories never move.
function byDay(days: number, names = COUNTRIES): MultiSeries {
  return {
    bucket: "day",
    lines: names.map((label, n) => ({
      value: label,
      label,
      points: Array.from({ length: days }, (_, i) => ({
        label: day(i - days + 1),
        value: Math.round((60 - n * 11) * (1 + i / days) * (i % 7 === 5 || i % 7 === 6 ? 0.7 : 1)),
      })),
    })),
  };
}

const visitors = (value: number) => `${value.toLocaleString("en")} visitors`;
const base = { title: "Visitors by country", formatValue: visitors };

export const FiveLinesThirtyDays: Story = { args: { ...base, series: byDay(30) } };
export const WithOther: Story = {
  args: {
    ...base,
    series: byDay(30),
    other: { label: "Other", points: byDay(30, ["x"]).lines[0]!.points.map((point) => ({ ...point, value: 15 })) },
  },
};
export const OneLine: Story = { args: { ...base, series: byDay(30, ["Canada"]) } };
export const AFewDays: Story = { args: { ...base, series: byDay(5) } };
export const WithGaps: Story = {
  args: {
    ...base,
    series: {
      bucket: "day",
      lines: byDay(10, COUNTRIES.slice(0, 3)).lines.map((line, n) => ({
        ...line,
        points: line.points.map((point, i) => (i % (n + 3) === 2 ? { ...point, value: null } : point)),
      })),
    },
  },
};
export const OneDay: Story = { args: { ...base, series: byDay(1, ["Canada", "Brazil"]) } };
export const WeeksCutByTheRange: Story = {
  args: {
    ...base,
    series: {
      bucket: "week",
      lines: COUNTRIES.slice(0, 3).map((label, n) => ({
        value: label,
        label,
        points: Array.from({ length: 16 }, (_, i) => ({
          label: day(-7 * (15 - i) - 6),
          value: (i === 0 ? 0.4 : 1) * (300 - n * 70) + i * 10,
          ...(i === 0 ? { partial: true as const } : {}),
        })),
      })),
    },
  },
};
export const NumbersOnly: Story = { args: { title: "Sessions by country", series: byDay(20) } };
export const NoData: Story = { args: { ...base, series: { bucket: "day", lines: [] } } };
export const Loading: Story = { args: { ...base, series: { bucket: "day", lines: [] }, status: "loading" } };
export const Failed: Story = { args: { ...base, series: { bucket: "day", lines: [] }, status: "error", onRetry: () => {} } };

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: {
    title: "Besucherinnen und Besucher nach Land im gewählten Zeitraum",
    series: byDay(20, ["Vereinigte Staaten von Amerika", "Kanada", "Vereinigtes Königreich", "Deutschland", "Brasilien"]),
  },
};
