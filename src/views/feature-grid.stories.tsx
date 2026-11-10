import type { Meta, StoryObj } from "@storybook/react";
import { Activity, BarChart3, FileText, Globe, Target, Users } from "lucide-react";
import { FeatureGrid } from "./feature-grid.tsx";

const meta = {
  title: "FeatureGrid",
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

const items = [
  { icon: Activity, title: "Events", description: "Every action your visitors take, counted as it happens." },
  { icon: Target, title: "Goals", description: "Say what matters, and watch it move.", href: "#goals" },
  { icon: BarChart3, title: "Funnels", description: "See where people stop on the way to a goal.", href: "#funnels" },
  { icon: FileText, title: "Reports", description: "A summary in your inbox each week." },
  { icon: Globe, title: "Locations", description: "Where your visitors are, by country." },
  { icon: Users, title: "Teams", description: "Share a project with the people who need it." },
];

export const ThreeColumns: Story = { render: () => <FeatureGrid items={items} /> };

export const TwoColumns: Story = { render: () => <FeatureGrid items={items.slice(0, 4)} columns={2} /> };

export const OneColumn: Story = { render: () => <FeatureGrid items={items.slice(0, 3)} columns={1} /> };

export const WithoutIcons: Story = {
  render: () => <FeatureGrid items={items.map(({ title, description }) => ({ title, description }))} />,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <FeatureGrid
      items={[
        {
          icon: Activity,
          title: "Ereignisprotokollierung",
          description: "Jede Handlung Ihrer Besucherinnen und Besucher, gezählt in dem Moment, in dem sie geschieht.",
        },
        {
          icon: Target,
          title: "Zielverfolgungsübersicht",
          description: "Legen Sie fest, was zählt, und beobachten Sie die Entwicklung.",
          href: "#goals",
        },
      ]}
    />
  ),
};
