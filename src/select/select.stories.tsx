import type { Meta, StoryObj } from "@storybook/react";
import { Globe, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { ComboBox } from "./combo-box.tsx";
import { SelectOption, SelectSection } from "./option.tsx";
import { Select } from "./select.tsx";
import type { SelectItem } from "./types.ts";

const meta = {
  title: "Select and ComboBox",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: "grid", gap: "var(--dc-space-5)", maxWidth: "28rem" } as const;

const COUNTRIES: SelectItem[] = [
  { id: "ca", label: "Canada", description: "North America" },
  { id: "fr", label: "France", description: "Europe" },
  { id: "de", label: "Germany", description: "Europe" },
  { id: "br", label: "Brazil", description: "South America" },
  { id: "jp", label: "Japan", description: "Asia" },
];

const CHANNELS: SelectItem[] = [
  { id: "email", label: "Email", icon: Mail },
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "web", label: "Web", icon: Globe },
];

export const SelectBasics: Story = {
  render: () => (
    <div style={grid}>
      <Select label="Country" items={COUNTRIES} placeholder="Choose a country" />
      <Select
        label="Contact by"
        items={CHANNELS}
        defaultSelectedKey="chat"
        description="How we reach you."
        necessity="optional"
      />
      <Select label="Region" placeholder="Choose a region">
        <SelectSection title="Americas">
          <SelectOption id="ca" label="Canada" />
          <SelectOption id="br" label="Brazil" />
        </SelectSection>
        <SelectSection title="Europe">
          <SelectOption id="fr" label="France" />
          <SelectOption id="de" label="Germany" />
        </SelectSection>
      </Select>
    </div>
  ),
};

export const SelectStates: Story = {
  render: () => (
    <div style={grid}>
      <Select label="Required" items={COUNTRIES} isRequired necessity="required" />
      <Select label="Disabled" items={COUNTRIES} isDisabled defaultSelectedKey="ca" />
      <Select
        label="Invalid"
        items={COUNTRIES}
        isInvalid
        errorMessage="Choose a country we ship to."
        description="Shipping is limited."
      />
      <Select label="Loading options" items={COUNTRIES} isPending description="Fetching the list." />
    </div>
  ),
};

export const ComboBoxBasics: Story = {
  render: () => (
    <div style={grid}>
      <ComboBox label="Country" items={COUNTRIES} placeholder="Type to search" />
      <ComboBox
        label="Country or territory"
        items={COUNTRIES}
        allowsCustomValue
        description="Type anything if yours is not listed."
        necessity="optional"
      />
      <ComboBox label="Region" placeholder="Type to search">
        <SelectSection title="Americas">
          <SelectOption id="ca" label="Canada" />
          <SelectOption id="br" label="Brazil" />
        </SelectSection>
        <SelectSection title="Europe">
          <SelectOption id="fr" label="France" />
          <SelectOption id="de" label="Germany" />
        </SelectSection>
      </ComboBox>
    </div>
  ),
};

export const ComboBoxStates: Story = {
  render: () => (
    <div style={grid}>
      <ComboBox label="Required" items={COUNTRIES} isRequired necessity="required" />
      <ComboBox label="Disabled" items={COUNTRIES} isDisabled defaultSelectedKey="ca" />
      <ComboBox label="Read only" items={COUNTRIES} isReadOnly defaultSelectedKey="fr" />
      <ComboBox
        label="Invalid"
        items={COUNTRIES}
        isInvalid
        errorMessage="Choose a country we ship to."
        description="Shipping is limited."
      />
      <ComboBox label="Loading options" items={COUNTRIES} isPending description="Fetching the list." />
    </div>
  ),
};

function Controlled() {
  const [key, setKey] = useState<string | null>("de");
  return (
    <div style={grid}>
      <Select
        label="Country"
        items={COUNTRIES}
        selectedKey={key}
        onSelectionChange={(next) => setKey(next === null ? null : String(next))}
      />
      <p>Chosen: {key ?? "nothing"}</p>
    </div>
  );
}

export const ControlledSelect: Story = { render: () => <Controlled /> };

/** At 600px and narrower both open a bottom sheet. The ComboBox sheet has its own text input. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={grid}>
      <Select label="Country" items={COUNTRIES} placeholder="Choose a country" />
      <ComboBox label="Country" items={COUNTRIES} placeholder="Type to search" />
    </div>
  ),
};
