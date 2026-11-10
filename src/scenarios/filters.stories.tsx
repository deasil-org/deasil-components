import type { Meta, StoryObj } from "@storybook/react";
import { FieldStates } from "./field-states.tsx";
import { LiveFilters } from "./filters.tsx";

const meta = {
  title: "Scenarios/Filters and field states",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Live: Story = {
  name: "Live filters",
  render: () => <LiveFilters />,
};

export const AllStates: Story = {
  name: "Disabled, read-only and invalid",
  render: () => <FieldStates />,
};
