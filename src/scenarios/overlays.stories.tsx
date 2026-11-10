import type { Meta, StoryObj } from "@storybook/react";
import { FormInOverlay, TypeTheName } from "./overlays.tsx";

const meta = {
  title: "Scenarios/Forms in overlays",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const InDialog: Story = {
  name: "Form in a dialog",
  render: () => <FormInOverlay kind="modal" />,
};

export const InDrawer: Story = {
  name: "Form in a drawer",
  render: () => <FormInOverlay kind="drawer" />,
};

export const InDialogPhone: Story = {
  name: "Form in a dialog, phone width",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => <FormInOverlay kind="modal" />,
};

export const ConfirmByTyping: Story = {
  name: "Type the name to confirm",
  render: () => <TypeTheName />,
};
