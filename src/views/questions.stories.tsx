import type { Meta, StoryObj } from "@storybook/react";
import { Link } from "../button/index.ts";
import { Questions } from "./questions.tsx";

const meta = {
  title: "Questions",
  parameters: { layout: "fullscreen" },
  decorators: [
    (Story) => (
      <main style={{ padding: "2rem 1rem", maxInlineSize: "48rem" }}>
        <Story />
      </main>
    ),
  ],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  {
    id: "what",
    question: "What does it do?",
    answer: (
      <>
        <p>It counts events and draws them as charts.</p>
        <p>
          Read the <Link href="#guide">guide</Link> to see what it can measure.
        </p>
      </>
    ),
  },
  {
    id: "limits",
    question: "Are there limits?",
    answer: (
      <ul>
        <li>Twenty projects for each account</li>
        <li>Five members for each project</li>
      </ul>
    ),
  },
  { id: "cost", question: "What does it cost?", answer: "The starter plan is free." },
];

export const WithTitle: Story = {
  render: () => (
    <Questions
      eyebrow="Help"
      title="Frequently asked questions"
      description="Short answers to what people ask first."
      items={items}
    />
  ),
};

export const WithoutTitle: Story = {
  render: () => (
    <section aria-label="Questions">
      <Questions items={items} />
    </section>
  ),
};

export const OneAtATime: Story = {
  render: () => <Questions title="Questions" items={items} allowsMultipleExpanded={false} />,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Questions
      title="Häufig gestellte Fragen"
      description="Kurze Antworten auf die Fragen, die am häufigsten gestellt werden."
      items={[
        {
          id: "a",
          question: "Welche Auswertungsmöglichkeiten gibt es für Berichtsübersichten?",
          answer: <p>Ereignisse, Ziele, Trichter und wöchentliche Zusammenfassungen.</p>,
        },
        { id: "b", question: "Was kostet der Einstieg?", answer: <p>Der Einstiegstarif ist kostenlos.</p> },
      ]}
    />
  ),
};
