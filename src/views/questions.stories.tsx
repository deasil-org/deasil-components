import type { Meta, StoryObj } from "@storybook/react";
import { Link } from "../button/index.ts";
import { useId } from "react";
import { Questions, type QuestionsProps } from "./questions.tsx";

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

const makeItems = (prefix: string) => [
  {
    id: `${prefix}-what`,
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
    id: `${prefix}-limits`,
    question: "Are there limits?",
    answer: (
      <ul>
        <li>Twenty projects for each account</li>
        <li>Five members for each project</li>
      </ul>
    ),
  },
  { id: `${prefix}-cost`, question: "What does it cost?", answer: "The starter plan is free." },
];

// Ids come from useId, so two copies of a story on one page never share one.
function Demo(props: Omit<QuestionsProps, "items"> & { items?: (prefix: string) => QuestionsProps["items"] }) {
  const prefix = useId();
  const { items = makeItems, ...rest } = props;
  return <Questions {...rest} items={items(prefix)} />;
}

export const WithTitle: Story = {
  render: () => (
    <Demo eyebrow="Help" title="Frequently asked questions" description="Short answers to what people ask first." />
  ),
};

export const WithoutTitle: Story = {
  render: () => (
    <section aria-label="Questions">
      <Demo />
    </section>
  ),
};

export const OneAtATime: Story = {
  render: () => <Demo title="Questions" allowsMultipleExpanded={false} />,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Demo
      title="Häufig gestellte Fragen"
      description="Kurze Antworten auf die Fragen, die am häufigsten gestellt werden."
      items={(prefix) => [
        {
          id: `${prefix}-a`,
          question: "Welche Auswertungsmöglichkeiten gibt es für Berichtsübersichten?",
          answer: <p>Ereignisse, Ziele, Trichter und wöchentliche Zusammenfassungen.</p>,
        },
        { id: `${prefix}-b`, question: "Was kostet der Einstieg?", answer: <p>Der Einstiegstarif ist kostenlos.</p> },
      ]}
    />
  ),
};
