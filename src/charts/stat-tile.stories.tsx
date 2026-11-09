import type { Meta, StoryObj } from "@storybook/react";
import { Sparkline } from "./sparkline.tsx";
import { StatTile } from "./stat-tile.tsx";

const meta = {
  title: "Charts/StatTile",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = { render: () => <StatTile label="Visitors" value={12345} /> };

export const Rise: Story = {
  render: () => <StatTile label="Visitors" value={12345} delta={0.12} deltaLabel="vs previous 30 days" />,
};

export const Fall: Story = {
  render: () => <StatTile label="Visitors" value={9210} delta={-0.08} deltaLabel="vs previous 30 days" />,
};

export const Flat: Story = { render: () => <StatTile label="Visitors" value={100} delta={0} deltaLabel="vs last week" /> };

export const LowerIsBetter: Story = {
  render: () => (
    <div className="sb-stack">
      <StatTile label="Bounce rate" value="41%" delta={-0.05} lowerIsBetter deltaLabel="vs last week" />
      <StatTile label="Bounce rate" value="47%" delta={0.05} lowerIsBetter deltaLabel="vs last week" />
    </div>
  ),
};

export const WithSparkline: Story = {
  render: () => (
    <StatTile
      label="Visitors"
      value={12345}
      delta={0.12}
      deltaLabel="vs previous 30 days"
      sparkline={<Sparkline points={[3, 5, 4, 8, 6, 9, 12]} />}
    />
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <StatTile
      label="Eindeutige Besucherinnen und Besucher im gewählten Zeitraum"
      value={1234567}
      delta={0.123}
      deltaLabel="gegenüber den vorherigen 30 Tagen"
      sparkline={<Sparkline points={[1, 3, 2, 5]} />}
    />
  ),
};
