import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { LanguageSelect, type LocaleChoice } from "./language-select.tsx";

const meta = {
  title: "LanguageSelect",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const LOCALES: LocaleChoice[] = [
  { id: "en", name: "English" },
  { id: "fr", name: "Français" },
  { id: "es", name: "Español" },
  { id: "pt", name: "Português" },
  { id: "de", name: "Deutsch" },
];

function Example({ initial = "fr", label, isDisabled }: { initial?: string; label?: string; isDisabled?: boolean }) {
  const [value, setValue] = useState(initial);
  return (
    <div style={{ maxInlineSize: 280 }}>
      <LanguageSelect locales={LOCALES} value={value} onChange={setValue} label={label} isDisabled={isDisabled} />
    </div>
  );
}

export const Default: Story = { render: () => <Example /> };

export const WithYourOwnLabel: Story = { render: () => <Example label="Site language" /> };

export const Disabled: Story = { render: () => <Example isDisabled /> };

/** Narrow: the list opens as a sheet from the bottom. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ inlineSize: 320, maxInlineSize: "100%" }}>
      <Example />
    </div>
  ),
};
