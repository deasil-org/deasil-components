import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Tag, TagGroup } from "./tag-group.tsx";

const meta = {
  title: "TagGroup",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {
  render: () => (
    <TagGroup label="Topics">
      <Tag id="a">Analytics</Tag>
      <Tag id="b">Events</Tag>
      <Tag id="c">Funnels</Tag>
    </TagGroup>
  ),
};

function Filters() {
  const [filters, setFilters] = useState(["Country · France", "Page · /pricing", "Source · Search"]);
  return (
    <TagGroup
      label="Filters in force"
      onRemove={(keys) => setFilters((all) => all.filter((filter) => !keys.has(filter)))}
      emptyState="No filters"
    >
      {filters.map((filter) => (
        <Tag key={filter} id={filter}>
          {filter}
        </Tag>
      ))}
    </TagGroup>
  );
}

export const Removable: Story = { render: () => <Filters /> };

export const Selectable: Story = {
  render: () => (
    <div className="sb-stack">
      <TagGroup label="Pick several" selectionMode="multiple" defaultSelectedKeys={["b"]}>
        <Tag id="a">Daily</Tag>
        <Tag id="b">Weekly</Tag>
        <Tag id="c">Monthly</Tag>
      </TagGroup>
      <TagGroup label="Pick one" selectionMode="single" defaultSelectedKeys={["a"]} hideLabel>
        <Tag id="a">Light</Tag>
        <Tag id="b">Dark</Tag>
        <Tag id="c" isDisabled>
          Unavailable
        </Tag>
      </TagGroup>
    </div>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <TagGroup label="Filters" onRemove={() => {}}>
      <Tag id="a">Country · The Federal Republic of Germany</Tag>
      <Tag id="b">Page · /documentation/getting-started/installation</Tag>
      <Tag id="c">Source · Search</Tag>
    </TagGroup>
  ),
};
