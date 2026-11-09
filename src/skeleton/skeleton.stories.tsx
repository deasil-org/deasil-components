import type { Meta, StoryObj } from "@storybook/react";
import { Skeleton } from "./skeleton.tsx";

const meta = {
  title: "Skeleton",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { render: () => <Skeleton /> };

export const Lines: Story = {
  render: () => (
    <div className="sb-stack">
      <Skeleton lines={1} />
      <Skeleton lines={5} height="120px" />
    </div>
  ),
};

export const InABusyRegion: Story = {
  render: () => (
    <section aria-busy="true" aria-label="Pages">
      <Skeleton />
    </section>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <Skeleton lines={4} height="96px" />,
};
