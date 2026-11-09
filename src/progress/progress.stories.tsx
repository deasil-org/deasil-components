import type { Meta, StoryObj } from "@storybook/react";
import { Meter, type MeterTone } from "./meter.tsx";
import { ProgressBar } from "./progress-bar.tsx";

const TONES: MeterTone[] = ["accent", "success", "warning", "danger"];

const meta = {
  title: "Meter and ProgressBar",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Meters: Story = {
  render: () => (
    <div className="sb-stack">
      {TONES.map((tone, index) => (
        <Meter key={tone} label={`Storage (${tone})`} tone={tone} value={20 + index * 25} />
      ))}
      <Meter label="Events this month" value={2500} maxValue={10000} valueLabel="2,500 of 10,000" />
      <Meter aria-label="Hidden label" value={60} />
    </div>
  ),
};

export const PlanMarks: Story = {
  render: () => (
    <div className="sb-stack">
      <Meter
        label="Events"
        value={30000}
        maxValue={1000000}
        valueLabel="30,000"
        scale="stepped"
        marks={[
          { at: 10000, label: "10k", sublabel: "Free" },
          { at: 50000, label: "50k", sublabel: "Starter", current: true },
          { at: 250000, label: "250k", sublabel: "Growth" },
          { at: 1000000, label: "1M", sublabel: "Scale" },
        ]}
      />
      <Meter
        label="Seats"
        value={3}
        maxValue={10}
        marks={[
          { at: 0, label: "0" },
          { at: 5, label: "5" },
          { at: 10, label: "10" },
        ]}
      />
    </div>
  ),
};

export const ProgressBars: Story = {
  render: () => (
    <div className="sb-stack">
      <ProgressBar label="Uploading" value={40} />
      <ProgressBar label="Importing" isIndeterminate />
      <ProgressBar aria-label="Finishing" value={90} />
      <ProgressBar label="Nearly there" value={95} hideValue />
    </div>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div className="sb-stack">
      <Meter
        label="Events this month, across every project in the account"
        value={80}
        valueLabel="80,000 of 100,000"
        marks={[
          { at: 0, label: "0" },
          { at: 100, label: "100k" },
        ]}
      />
      <ProgressBar label="Importing your historical data" isIndeterminate />
    </div>
  ),
};
