import type { Meta, StoryObj } from "@storybook/react";
import { LinkButton } from "../button/index.ts";
import { Hero } from "./hero.tsx";

const meta = {
  title: "Hero",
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

const picture = (
  <svg role="img" aria-label="A sketch of a report" viewBox="0 0 320 200" width="100%">
    <rect x="1" y="1" width="318" height="198" rx="12" fill="none" stroke="currentColor" strokeWidth="2" />
    <path d="M24 150 L90 100 L150 124 L220 56 L296 84" fill="none" stroke="currentColor" strokeWidth="3" />
  </svg>
);

const actions = (
  <>
    <LinkButton href="#start">Get started</LinkButton>
    <LinkButton href="#tour" variant="outlined" tone="neutral">
      Take the tour
    </LinkButton>
  </>
);

export const WithMedia: Story = {
  render: () => (
    <Hero
      eyebrow="New this season"
      title="Reports your whole team reads"
      description="Bring the numbers into one place, and share them with a link."
      actions={actions}
      media={picture}
    />
  ),
};

export const TextOnly: Story = {
  render: () => (
    <Hero
      title="Reports your whole team reads"
      description="Bring the numbers into one place, and share them with a link."
      actions={actions}
    />
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Hero
      eyebrow="Neu in dieser Saison"
      title="Berichtsübersichten, die das gesamte Team tatsächlich liest"
      description="Bringen Sie die Zahlen an einem Ort zusammen und teilen Sie sie mit einem Link."
      actions={
        <>
          <LinkButton href="#start">Jetzt loslegen</LinkButton>
          <LinkButton href="#tour" variant="outlined" tone="neutral">
            Rundgang ansehen
          </LinkButton>
        </>
      }
      media={picture}
    />
  ),
};
