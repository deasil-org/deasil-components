import type { Meta, StoryObj } from "@storybook/react";
import { LinkButton } from "../button/index.ts";
import { PricingTable } from "./pricing-table.tsx";

const meta = {
  title: "PricingTable",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <main style={{ padding: "2rem 1rem" }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "$0",
    period: "per month",
    description: "For trying things out.",
    features: ["One project", "A weekly report", "Seven days of history"],
    action: (
      <LinkButton href="#starter" variant="outlined" tone="neutral">
        Start for free
      </LinkButton>
    ),
  },
  {
    id: "team",
    name: "Team",
    price: "$29",
    period: "per month",
    description: "For a group that works on it together.",
    features: ["Ten projects", "A daily report", "Shared access", "A year of history"],
    action: <LinkButton href="#team">Choose Team</LinkButton>,
    highlighted: true,
  },
  {
    id: "scale",
    name: "Scale",
    price: "$99",
    period: "per month",
    description: "For many projects and many people.",
    features: ["Unlimited projects", "A daily report", "Shared access", "Unlimited history"],
    action: (
      <LinkButton href="#scale" variant="outlined" tone="neutral">
        Choose Scale
      </LinkButton>
    ),
  },
];

export const ThreePlans: Story = { render: () => <PricingTable plans={plans} /> };

export const TwoPlans: Story = { render: () => <PricingTable plans={plans.slice(0, 2)} /> };

export const NoHighlight: Story = {
  render: () => <PricingTable plans={plans.map((plan) => ({ ...plan, highlighted: false }))} />,
};

export const CustomLabel: Story = {
  render: () => <PricingTable plans={plans} recommendedLabel="Most popular" />,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <PricingTable
      plans={plans.map((plan) => ({
        ...plan,
        name: `${plan.name}-Mitgliedschaft`,
        description: "Für Gruppen, die gemeinsam an Berichtsübersichten arbeiten.",
        features: ["Projektübergreifende Auswertungen", "Gemeinsame Arbeitsbereiche"],
      }))}
    />
  ),
};
