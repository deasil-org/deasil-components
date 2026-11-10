import type { Meta, StoryObj } from "@storybook/react";
import { useId } from "react";
import { LegalPage } from "./legal-page.tsx";

const meta = {
  title: "LegalPage",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const OTHERS = [
  { href: "#privacy", label: "Privacy notice" },
  { href: "#refunds", label: "Refunds" },
];

/** Section ids come from the story's own children, so each copy of the story makes its own. */
function Sample({ title, headings, phone }: { title: string; headings: string[]; phone?: boolean }) {
  const prefix = useId();
  return (
    <main>
      <LegalPage title={title} updated={new Date("2026-03-05T00:00:00Z")} otherDocuments={phone ? OTHERS.slice(0, 1) : OTHERS}>
        <p>Placeholder text standing in for a document.</p>
        {headings.flatMap((heading, index) => [
          <h2 key={`h${index}`} id={`${prefix}-${index}`}>
            {heading}
          </h2>,
          <p key={`p${index}`}>Placeholder text for the section called {heading}.</p>,
        ])}
      </LegalPage>
    </main>
  );
}

export const Default: Story = {
  render: () => <Sample title="Terms of use" headings={["Scope", "Your account", "Changes"]} />,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Sample
      title="Nutzungsbedingungen und Datenschutzhinweise"
      headings={["Geltungsbereich der Vereinbarung", "Haftungsbeschränkungen"]}
      phone
    />
  ),
};
