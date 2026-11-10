import type { Meta, StoryObj } from "@storybook/react";
import { InlineEdit, SettingsEdit } from "./settings.tsx";

const meta = {
  title: "Scenarios/Editing saved values",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Settings: Story = {
  name: "Settings",
  render: () => <SettingsEdit />,
};

export const Inline: Story = {
  name: "Inline edit",
  render: () => <InlineEdit />,
};
