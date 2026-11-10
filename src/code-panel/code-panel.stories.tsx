import type { Meta, StoryObj } from "@storybook/react";
import { CodePanel, type CodeTab } from "./code-panel.tsx";
import { CopyButton } from "./copy-button.tsx";

const meta = {
  title: "CodePanel",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const INSTALL: CodeTab[] = [
  { id: "npm", label: "npm", language: "terminal", code: "npm install example-package" },
  { id: "pnpm", label: "pnpm", language: "terminal", code: "pnpm add example-package" },
  { id: "yarn", label: "yarn", language: "terminal", code: "yarn add example-package" },
];

const LONG_LINE =
  'curl --request POST --header "Content-Type: application/json" --data \'{"event":"signup","plan":"team","source":"newsletter"}\' https://example.com/api/events';

export const SingleBlock: Story = {
  render: () => (
    <CodePanel
      label="Install"
      tabs={[{ id: "npm", label: "Install", language: "terminal", code: "npm install example-package" }]}
    />
  ),
};

export const WithTabs: Story = {
  render: () => <CodePanel label="Install" tabs={INSTALL} />,
};

export const WithACaption: Story = {
  render: () => (
    <CodePanel
      label="Install"
      tabs={[
        { ...INSTALL[0]!, caption: "Run this in your project folder, then restart the dev server." },
        INSTALL[1]!,
      ]}
    />
  ),
};

export const LongLinesScrollSideways: Story = {
  render: () => (
    <CodePanel label="Request" tabs={[{ id: "curl", label: "curl", language: "terminal", code: LONG_LINE }]} />
  ),
};

/** Narrow: the tabs scroll inside the head, the code scrolls inside the block, and the page does not. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <CodePanel
        label="Install"
        tabs={[
          ...INSTALL,
          { id: "bun", label: "bun", language: "terminal", code: "bun add example-package" },
          { id: "curl", label: "curl request", language: "terminal", code: LONG_LINE },
        ]}
      />
    </div>
  ),
};

export const CopyButtonStates: Story = {
  render: () => (
    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <CopyButton value="npm install example-package" />
      <CopyButton value="npm install example-package" label="Copy the command" variant="soft" tone="accent" />
      <CopyButton value="npm install example-package" size="lg" />
    </div>
  ),
};

/** The browser refuses the copy: the button says so, in the page's language, for five seconds. */
export const CopyFailed: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  play: async ({ canvasElement }) => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("Not allowed")) },
    });
    canvasElement.querySelector<HTMLButtonElement>(".dc-copy-button")?.click();
  },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <CodePanel label="Install" tabs={INSTALL} />
    </div>
  ),
};
