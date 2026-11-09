import type { Meta, StoryObj } from "@storybook/react";
import { Text } from "../typography/index.ts";
import { Disclosure, DisclosureGroup } from "./disclosure.tsx";

const meta = {
  title: "Disclosure",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  render: () => (
    <Disclosure title="How long are reports kept?">
      <Text>For as long as the project exists.</Text>
    </Disclosure>
  ),
};

export const OpenAtFirst: Story = {
  render: () => (
    <Disclosure title="How long are reports kept?" defaultExpanded>
      <Text>For as long as the project exists.</Text>
    </Disclosure>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Disclosure title="Advanced options" isDisabled>
      <Text>Not available on this plan.</Text>
    </Disclosure>
  ),
};

const QUESTIONS = [
  ["install", "How do I install it?", "Add one line to your pages."],
  ["data", "What does it count?", "Visits to pages and the events you send."],
  ["export", "Can I export reports?", "Yes, as a spreadsheet or as an image."],
] as const;

/** Opening one closes the others. */
export const GroupOneAtATime: Story = {
  render: () => (
    <DisclosureGroup defaultExpandedKeys={["install"]}>
      {QUESTIONS.map(([id, question, answer]) => (
        <Disclosure key={id} id={id} title={question}>
          <Text>{answer}</Text>
        </Disclosure>
      ))}
    </DisclosureGroup>
  ),
};

export const GroupAllowsMultipleExpanded: Story = {
  render: () => (
    <DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={["install", "data"]}>
      {QUESTIONS.map(([id, question, answer]) => (
        <Disclosure key={id} id={id} title={question}>
          <Text>{answer}</Text>
        </Disclosure>
      ))}
    </DisclosureGroup>
  ),
};

export const PhoneWidthWithLongTitles: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <DisclosureGroup>
        <Disclosure id="a" title="Wie lange werden die Berichte aufbewahrt, und kann ich sie löschen?">
          <Text>Solange das Projekt besteht.</Text>
        </Disclosure>
        <Disclosure id="b" title="Donnerstagnachmittagsveranstaltungsplanung">
          <Text>Antwort.</Text>
        </Disclosure>
      </DisclosureGroup>
    </div>
  ),
};

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <DisclosureGroup defaultExpandedKeys={["a"]}>
        <Disclosure id="a" title="كيف أبدأ؟">
          <Text>أضف سطرا واحدا.</Text>
        </Disclosure>
        <Disclosure id="b" title="ماذا يُحتسب؟">
          <Text>الزيارات.</Text>
        </Disclosure>
      </DisclosureGroup>
    </div>
  ),
};
