import type { Meta, StoryObj } from "@storybook/react";
import { LongForm, MultiStep } from "./long-forms.tsx";

const meta = {
  title: "Scenarios/Long and multi-step forms",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const InFieldsets: Story = {
  name: "Long form in fieldsets",
  render: () => <LongForm />,
};

export const Steps: Story = {
  name: "Multi-step form",
  render: () => <MultiStep />,
};
