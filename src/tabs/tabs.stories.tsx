import type { Meta, StoryObj } from "@storybook/react";
import { Text } from "../typography/index.ts";
import { TabLinks } from "./tab-links.tsx";
import { Tab, TabList, TabPanel, Tabs } from "./tabs.tsx";

const meta = {
  title: "Tabs",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Tabs defaultSelectedKey="overview">
      <TabList aria-label="Reports">
        <Tab id="overview">Overview</Tab>
        <Tab id="pages">Pages</Tab>
        <Tab id="sources">Sources</Tab>
      </TabList>
      <TabPanel id="overview">
        <Text>Visitors and views for the period.</Text>
      </TabPanel>
      <TabPanel id="pages">
        <Text>The pages people read most.</Text>
      </TabPanel>
      <TabPanel id="sources">
        <Text>Where visitors came from.</Text>
      </TabPanel>
    </Tabs>
  ),
};

export const WithADisabledTab: Story = {
  render: () => (
    <Tabs defaultSelectedKey="overview">
      <TabList aria-label="Reports">
        <Tab id="overview">Overview</Tab>
        <Tab id="funnels" isDisabled>
          Funnels
        </Tab>
        <Tab id="goals">Goals</Tab>
      </TabList>
      <TabPanel id="overview">
        <Text>Overview.</Text>
      </TabPanel>
      <TabPanel id="goals">
        <Text>Goals.</Text>
      </TabPanel>
    </Tabs>
  ),
};

const MANY = ["Overview", "Top pages", "Entry pages", "Exit pages", "Referrers", "Countries", "Devices", "Campaigns"];

/** Narrow: the list scrolls sideways inside itself and opens with the selected tab in view. */
export const PhoneWidthWithManyTabs: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <Tabs defaultSelectedKey="Devices">
        <TabList aria-label="Reports">
          {MANY.map((name) => (
            <Tab key={name} id={name}>
              {name}
            </Tab>
          ))}
        </TabList>
        {MANY.map((name) => (
          <TabPanel key={name} id={name}>
            <Text>{name}</Text>
          </TabPanel>
        ))}
      </Tabs>
    </div>
  ),
};

export const Links: Story = {
  render: () => (
    <TabLinks
      label="Pages"
      items={[
        { href: "#top", label: "Top pages", current: true },
        { href: "#entry", label: "Entry pages", current: false },
        { href: "#exit", label: "Exit pages", current: false },
      ]}
    />
  ),
};

export const LinksAtPhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <TabLinks
        label="Pages"
        items={MANY.map((name, index) => ({ href: `#${index}`, label: name, current: name === "Referrers" }))}
      />
    </div>
  ),
};
