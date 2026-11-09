import type { Meta, StoryObj } from "@storybook/react";
import { Breadcrumbs } from "./breadcrumbs.tsx";

const meta = {
  title: "Breadcrumbs",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Breadcrumbs
      items={[
        { label: "Projects", href: "#projects" },
        { label: "Marketing site", href: "#site" },
        { label: "Funnels" },
      ]}
    />
  ),
};

export const SingleItem: Story = {
  render: () => <Breadcrumbs items={[{ label: "Projects" }]} />,
};

/** A long trail wraps onto more lines, so nothing scrolls sideways. */
export const LongTrailAtPhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <Breadcrumbs
        items={[
          { label: "Projects", href: "#1" },
          { label: "Marketing site for the spring campaign", href: "#2" },
          { label: "Funnels", href: "#3" },
          { label: "Signup to first purchase", href: "#4" },
          { label: "Step details and drop-off by country" },
        ]}
      />
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <Breadcrumbs
        label="مسار التنقل"
        items={[
          { label: "المشاريع", href: "#projects" },
          { label: "الموقع", href: "#site" },
          { label: "القمع" },
        ]}
      />
    </div>
  ),
};
