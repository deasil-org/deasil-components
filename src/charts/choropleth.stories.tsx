import type { Meta, StoryObj } from "@storybook/react";
import { Choropleth } from "./choropleth.tsx";
import { squares } from "./choropleth-fixture.ts";

const meta = {
  title: "Charts/Choropleth",
  component: Choropleth,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Choropleth>;

export default meta;
type Story = StoryObj<typeof meta>;

const orders = (value: number) => `${value.toLocaleString("en")} orders`;
const base = { title: "Orders by region", geography: squares(), values: { AA: 1200, BB: 340, CC: 95 }, formatValue: orders };

export const Default: Story = { args: base };
export const WithLinks: Story = { args: { ...base, href: (id: string) => `#region-${id}`, onSelect: () => {} } };
export const SomeRegionsWithoutValues: Story = { args: { ...base, values: { AA: 1200 } } };
export const RegionsNotInTheMap: Story = { args: { ...base, values: { AA: 1200, BB: 340, ZZ: 20 } } };
export const OneCountry: Story = { args: { ...base, geography: squares(50), projection: "conformalConic" } };
export const NothingToMap: Story = { args: { ...base, values: {} } };
export const Loading: Story = { args: { ...base, status: "loading" } };
export const Failed: Story = { args: { ...base, status: "error", onRetry: () => {} } };
export const PhoneWidth: Story = {
  args: base,
  decorators: [(Story) => <div style={{ maxInlineSize: 320 }}><Story /></div>],
};
