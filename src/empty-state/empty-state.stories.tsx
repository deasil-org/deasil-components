import type { Meta, StoryObj } from "@storybook/react";
import { Inbox } from "lucide-react";
import { Button } from "../button/index.ts";
import { EmptyState } from "./empty-state.tsx";

const meta = {
  title: "EmptyState",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {
  render: () => (
    <EmptyState
      icon={Inbox}
      title="No events yet"
      description="Events appear here once your site sends its first one."
      action={<Button>Install the snippet</Button>}
    />
  ),
};

export const TitleOnly: Story = { render: () => <EmptyState title="Nothing to show" /> };

export const DeeperHeading: Story = {
  render: () => (
    <section aria-label="Reports">
      <EmptyState
        icon={Inbox}
        headingLevel={4}
        title="No reports"
        description="Reports you schedule are listed here."
      />
    </section>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <EmptyState
      icon={Inbox}
      title="Keine Ereignisse in diesem Zeitraum"
      description="Sobald Ihre Website das erste Ereignis sendet, erscheint es hier mit allen Angaben."
      action={<Button>Ereignis-Snippet installieren</Button>}
    />
  ),
};
