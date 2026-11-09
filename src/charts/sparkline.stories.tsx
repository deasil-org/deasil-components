import type { Meta, StoryObj } from "@storybook/react";
import { Sparkline } from "./sparkline.tsx";

const meta = {
  title: "Charts/Sparkline",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Standalone: Story = {
  render: () => <Sparkline points={[3, 5, 4, 8, 6, 9, 12]} aria-label="Visitors rose from 3 to 12 over 7 days" />,
};

export const Decorative: Story = { render: () => <Sparkline points={[3, 5, 4, 8, 6, 9, 12]} /> };

export const Series: Story = {
  render: () => (
    <div className="sb-stack">
      {[0, 1, 2, 3, 4, 5].map((series) => (
        <Sparkline key={series} series={series} points={[2, 6, 3, 8, 5]} aria-label={`Series ${series + 1}`} />
      ))}
    </div>
  ),
};

export const FlatAndSingle: Story = {
  render: () => (
    <div className="sb-stack">
      <Sparkline points={[0, 0, 0, 0]} aria-label="No visitors" />
      <Sparkline points={[4]} aria-label="One day of data" />
    </div>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <Sparkline points={[1, 3, 2, 5]} aria-label="Visitors over four days" />,
};
