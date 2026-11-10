import type { Meta, StoryObj } from "@storybook/react";
import { RetentionChart, type Cohort } from "./retention-chart.tsx";

const meta = {
  title: "Charts/RetentionChart",
  component: RetentionChart,
  parameters: { layout: "padded" },
} satisfies Meta<typeof RetentionChart>;

export default meta;
type Story = StoryObj<typeof meta>;

const START = Date.UTC(2026, 6, 27);
const week = (index: number) => new Date(START + index * 7 * 86_400_000).toISOString().slice(0, 10);

// Each cohort has come back for as many weeks as it is old, and holds on a little better than the one before.
function cohorts(count: number, size = 120): Cohort[] {
  return Array.from({ length: count }, (_, n) => [
    { week: week(n), offset: 0, count: size },
    ...Array.from({ length: count - 1 - n }, (_, i) => ({
      week: week(n),
      offset: i + 1,
      count: Math.max(1, Math.round(size * (0.42 + n * 0.015) * 0.82 ** i)),
    })),
  ]).flat();
}

const base = { title: "Weekly cohorts" };

export const SevenCohorts: Story = { args: { ...base, cohorts: cohorts(7) } };
export const ThreeCohorts: Story = { args: { ...base, cohorts: cohorts(3) } };
export const TwelveCohorts: Story = { args: { ...base, cohorts: cohorts(12) } };
export const OneCohortBack: Story = { args: { ...base, cohorts: cohorts(2) } };
export const WithAGapAndToday: Story = {
  args: {
    ...base,
    now: new Date(`${week(5)}T12:00:00Z`),
    cohorts: cohorts(6).filter((row) => !(row.week === week(1) && row.offset === 2)),
  },
};
export const OwnAxisTitle: Story = { args: { ...base, cohorts: cohorts(5), axisTitle: "Weeks since signup" } };
export const NobodyBack: Story = { args: { ...base, cohorts: cohorts(1) } };
export const Loading: Story = { args: { ...base, cohorts: [], status: "loading" } };
export const Failed: Story = { args: { ...base, cohorts: [], status: "error", onRetry: () => {} } };

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  args: { title: "Wöchentliche Kohorten der Besucherinnen und Besucher", cohorts: cohorts(8) },
};
