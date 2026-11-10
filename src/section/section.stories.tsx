import type { Meta, StoryObj } from "@storybook/react";
import { Text } from "../typography/index.ts";
import { Container, Section } from "./section.tsx";

const meta = {
  title: "Section",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {
  render: () => (
    <Section heading="Plans">
      <Text>Choose the plan that fits the size of your site.</Text>
    </Section>
  ),
};

export const Raised: Story = {
  render: () => (
    <>
      <Section heading="Why it is simple">
        <Text>A plain band on the page surface.</Text>
      </Section>
      <Section surface="raised" heading="How it works">
        <Text>A raised band between hairlines sets this section apart.</Text>
      </Section>
      <Section heading="Questions" headingLevel={3} headingSize="xl">
        <Text>Level three, drawn at the xl step.</Text>
      </Section>
    </>
  ),
};

export const WithoutAHeading: Story = {
  render: () => (
    <Section aria-label="Introduction">
      <Text>A section named by a label, not a visible heading.</Text>
    </Section>
  ),
};

export const ContainerAlone: Story = {
  render: () => (
    <Container>
      <Text>Centred at the page width, with a side gutter.</Text>
    </Container>
  ),
};

/** Narrow: a gutter of at least 16px, more where a notch or rounded corner needs it. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <Section surface="raised" heading="Anwendungsbeispiele und Preisübersicht">
        <Text>Content never touches the edge of the screen.</Text>
      </Section>
    </div>
  ),
};
