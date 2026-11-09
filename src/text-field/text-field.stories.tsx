import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { NumberField } from "./number-field.tsx";
import { SearchField } from "./search-field.tsx";
import { TextField } from "./text-field.tsx";

const meta = {
  title: "Fields",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: "grid", gap: "var(--dc-space-5)", maxWidth: "28rem" } as const;

export const Text: Story = {
  render: () => (
    <div style={grid}>
      <TextField label="Name" placeholder="Ada Lovelace" description="As it appears on invoices." />
      <TextField label="Email" type="email" necessity="required" isRequired inputMode="email" autoComplete="email" />
      <TextField label="Nickname" necessity="optional" />
      <TextField label="Website" prefix="https://" suffix=".com" />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={grid}>
      <TextField label="Disabled" isDisabled defaultValue="Cannot edit" />
      <TextField label="Read only" isReadOnly defaultValue="Can select and copy" />
      <TextField
        label="Invalid"
        isInvalid
        defaultValue="taken"
        errorMessage="That name is already in use."
        description="Pick something unique."
      />
      <TextField label="Checking" isPending defaultValue="ada" description="Checking whether the name is free." />
      <TextField label="Validated" type="email" showValid defaultValue="ada@example.com" />
    </div>
  ),
};

function Validated() {
  return (
    <div style={grid}>
      <TextField
        label="Email, validated when you leave it"
        type="email"
        showValid
        description="Type an address and press Tab."
      />
    </div>
  );
}

export const ValidAfterValidation: Story = { render: () => <Validated /> };

export const Multiline: Story = {
  render: () => (
    <div style={grid}>
      <TextField
        label="Notes"
        multiline
        maxLength={280}
        description="Grows with your text, up to eight lines."
        defaultValue={"One\nTwo\nThree\nFour\nFive"}
      />
    </div>
  ),
};

export const CharacterCount: Story = {
  render: () => (
    <div style={grid}>
      <TextField label="Short bio" maxLength={20} defaultValue="Within the limit" />
      <TextField label="Over the limit" maxLength={10} defaultValue="This is too long" />
    </div>
  ),
};

function Search() {
  const [submitted, setSubmitted] = useState("");
  return (
    <div style={grid}>
      <SearchField label="Search pages" placeholder="Search" onSubmit={setSubmitted} defaultValue="pricing" />
      <SearchField label="Empty" placeholder="Search" />
      <SearchField label="Pending" isPending defaultValue="usage" />
      <SearchField label="Disabled" isDisabled defaultValue="usage" />
      <p>{submitted ? `Submitted: ${submitted}` : "Press Enter to submit."}</p>
    </div>
  );
}

export const Searching: Story = { render: () => <Search /> };

export const Numbers: Story = {
  render: () => (
    <div style={grid}>
      <NumberField label="Seats" defaultValue={3} minValue={1} maxValue={50} />
      <NumberField
        label="Price"
        defaultValue={19.5}
        formatOptions={{ style: "currency", currency: "USD" }}
        description="Formatted in the active language."
      />
      <NumberField label="Growth" defaultValue={0.25} formatOptions={{ style: "percent" }} />
      <NumberField label="Weight" defaultValue={70} suffix="kg" showValid />
      <NumberField label="Read only" isReadOnly defaultValue={4} />
      <NumberField label="Disabled" isDisabled defaultValue={4} />
      <NumberField label="Invalid" isInvalid defaultValue={0} errorMessage="Choose at least one seat." />
    </div>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={grid}>
      <TextField label="A label that is long enough to wrap on a narrow screen" description="Help text under the field." />
      <SearchField label="Search" defaultValue="analytics" />
      <NumberField label="Seats" defaultValue={3} />
      <TextField label="Notes" multiline maxLength={280} />
    </div>
  ),
};
