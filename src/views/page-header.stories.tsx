import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../button/index.ts";
import { Breadcrumbs } from "../breadcrumbs/index.ts";
import { PageHeader } from "./page-header.tsx";

const meta = {
  title: "PageHeader",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const trail = <Breadcrumbs items={[{ label: "Home", href: "#home" }, { label: "Reports", href: "#reports" }, { label: "Weekly" }]} />;

export const TitleOnly: Story = { render: () => <PageHeader title="Reports" /> };

export const Full: Story = {
  render: () => (
    <PageHeader
      breadcrumbs={trail}
      eyebrow="Overview"
      title="Weekly report"
      description="How the week compares with the one before it."
      actions={
        <>
          <Button variant="outlined">Share</Button>
          <Button>Export</Button>
        </>
      }
    />
  ),
};

export const LongTitle: Story = {
  render: () => (
    <PageHeader
      title="Einstellungen für die Weitergabe von Berichten an Mitglieder"
      actions={<Button>Speichern</Button>}
    />
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <PageHeader
      breadcrumbs={trail}
      eyebrow="Übersicht"
      title="Wochenbericht"
      description="So hat sich die Woche im Vergleich zur Vorwoche entwickelt."
      actions={
        <>
          <Button variant="outlined">Teilen</Button>
          <Button>Exportieren</Button>
        </>
      }
    />
  ),
};
