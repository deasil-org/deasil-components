import type { Meta, StoryObj } from "@storybook/react";
import { Badge, type BadgeTone, type BadgeVariant } from "./badge.tsx";

const VARIANTS: BadgeVariant[] = ["solid", "soft"];
const TONES: BadgeTone[] = ["accent", "neutral", "danger", "success", "warning"];

const meta = {
  title: "Badge",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: "flex", flexWrap: "wrap", gap: "var(--dc-space-3)", alignItems: "center" } as const;

export const VariantsAndTones: Story = {
  render: () => (
    <div className="sb-stack">
      {VARIANTS.map((variant) => (
        <div key={variant} style={row}>
          {TONES.map((tone) => (
            <Badge key={tone} variant={variant} tone={tone}>
              {tone === "danger" ? "Over the plan" : tone === "success" ? "Active" : tone === "warning" ? "Expiring" : tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const BesideAName: Story = {
  render: () => (
    <p>
      Marketing site <Badge tone="accent">Website</Badge> <Badge tone="danger" variant="solid">Over the plan</Badge>
    </p>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={row}>
      <Badge tone="success">Active</Badge>
      <Badge tone="warning">Expiring soon</Badge>
      <Badge tone="danger" variant="solid">
        Over the plan
      </Badge>
    </div>
  ),
};
