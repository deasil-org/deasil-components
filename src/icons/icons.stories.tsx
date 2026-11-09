import type { Meta, StoryObj } from "@storybook/react";
import { Bell, Check, Search, Settings } from "lucide-react";
import { Icon } from "./icon.tsx";

const meta = {
  title: "Icon",
  component: Icon,
  args: { icon: Search },
} satisfies Meta<typeof Icon>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sizes: Story = {
  render: () => (
    <p style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <Icon icon={Search} size="sm" />
      <Icon icon={Search} size="md" />
      <Icon icon={Search} size="lg" />
    </p>
  ),
};

export const Labelled: Story = {
  render: () => (
    <p style={{ display: "flex", gap: 16, alignItems: "center" }}>
      <Icon icon={Bell} label="Notifications" />
      <Icon icon={Settings} label="Settings" />
      <Icon icon={Check} />
    </p>
  ),
};
