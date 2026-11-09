import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Checkbox } from "./checkbox.tsx";
import { CheckboxGroup } from "./checkbox-group.tsx";
import { Radio, RadioGroup } from "./radio.tsx";
import { Switch } from "./switch.tsx";

const meta = {
  title: "Checks",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: "grid", gap: "var(--dc-space-5)", maxWidth: "28rem" } as const;

export const Checkboxes: Story = {
  render: () => (
    <div style={grid}>
      <Checkbox>Unchecked</Checkbox>
      <Checkbox defaultSelected>Checked</Checkbox>
      <Checkbox isIndeterminate>Indeterminate</Checkbox>
      <Checkbox defaultSelected description="Such as region, country or city.">
        With a description
      </Checkbox>
    </div>
  ),
};

export const CheckboxStates: Story = {
  render: () => (
    <div style={grid}>
      <Checkbox isRequired>Required</Checkbox>
      <Checkbox isDisabled>Disabled</Checkbox>
      <Checkbox isDisabled defaultSelected>
        Disabled and checked
      </Checkbox>
      <Checkbox isReadOnly defaultSelected>
        Read only
      </Checkbox>
      <Checkbox isInvalid errorMessage="You must accept the terms to continue.">
        Invalid
      </Checkbox>
      <Checkbox isInvalid isSelected description="Help text stays." errorMessage="Something is wrong.">
        Invalid and checked
      </Checkbox>
    </div>
  ),
};

function SelectAll() {
  const [selected, setSelected] = useState<string[]>(["email"]);
  const all = ["email", "sms", "push"];
  return (
    <div style={grid}>
      <Checkbox
        isSelected={selected.length === all.length}
        isIndeterminate={selected.length > 0 && selected.length < all.length}
        onChange={(on) => setSelected(on ? all : [])}
      >
        All channels
      </Checkbox>
      <CheckboxGroup label="Channels" value={selected} onChange={setSelected}>
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="sms">Text message</Checkbox>
        <Checkbox value="push">Push</Checkbox>
      </CheckboxGroup>
    </div>
  );
}

export const IndeterminateSelectAll: Story = { render: () => <SelectAll /> };

export const CheckboxGroups: Story = {
  render: () => (
    <div style={grid}>
      <CheckboxGroup label="Notify me by" necessity="optional" description="Pick any that apply.">
        <Checkbox value="email">Email</Checkbox>
        <Checkbox value="sms" description="Standard rates apply.">
          Text message
        </Checkbox>
      </CheckboxGroup>
      <CheckboxGroup label="Agree to" necessity="required" isRequired isInvalid errorMessage="Choose at least one.">
        <Checkbox value="terms">Terms</Checkbox>
        <Checkbox value="privacy">Privacy notice</Checkbox>
      </CheckboxGroup>
      <CheckboxGroup label="Locked" isDisabled defaultValue={["a"]}>
        <Checkbox value="a">Option A</Checkbox>
        <Checkbox value="b">Option B</Checkbox>
      </CheckboxGroup>
      <CheckboxGroup label="Read only" isReadOnly defaultValue={["a"]}>
        <Checkbox value="a">Option A</Checkbox>
        <Checkbox value="b">Option B</Checkbox>
      </CheckboxGroup>
    </div>
  ),
};

export const RadioGroups: Story = {
  render: () => (
    <div style={grid}>
      <RadioGroup label="Plan" name="plan-a" defaultValue="free" necessity="required" description="Change it any time.">
        <Radio value="free" description="No cost, limited history.">
          Free
        </Radio>
        <Radio value="pro">Pro</Radio>
        <Radio value="team" isDisabled>
          Team (disabled)
        </Radio>
      </RadioGroup>
      <RadioGroup label="Layout" name="layout" orientation="horizontal" defaultValue="list">
        <Radio value="list">List</Radio>
        <Radio value="grid">Grid</Radio>
      </RadioGroup>
    </div>
  ),
};

export const RadioStates: Story = {
  render: () => (
    <div style={grid}>
      <RadioGroup label="Invalid" name="plan-b" isInvalid errorMessage="Pick a plan to continue.">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
      <RadioGroup label="Disabled" name="plan-c" isDisabled defaultValue="free">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
      <RadioGroup label="Read only" name="plan-d" isReadOnly defaultValue="free">
        <Radio value="free">Free</Radio>
        <Radio value="pro">Pro</Radio>
      </RadioGroup>
    </div>
  ),
};

export const Switches: Story = {
  render: () => (
    <div style={grid}>
      <Switch>Off</Switch>
      <Switch defaultSelected>On</Switch>
      <Switch defaultSelected description="Email me when traffic spikes.">
        With a description
      </Switch>
      <Switch isDisabled>Disabled off</Switch>
      <Switch isDisabled defaultSelected>
        Disabled on
      </Switch>
      <Switch isReadOnly defaultSelected>
        Read only
      </Switch>
    </div>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ ...grid, maxWidth: "20rem" }}>
      <CheckboxGroup label="Benachrichtigungen" necessity="optional" description="Wählen Sie beliebig viele aus.">
        <Checkbox value="a" description="Eine lange Beschreibung, die über mehrere Zeilen umbrechen muss.">
          Eine sehr lange Beschriftung ohne Unterbrechung für schmale Bildschirme
        </Checkbox>
        <Checkbox value="b">Kurz</Checkbox>
      </CheckboxGroup>
      <RadioGroup label="Plan" name="plan-phone" defaultValue="a">
        <Radio value="a">Monatlich</Radio>
        <Radio value="b">Jährlich</Radio>
      </RadioGroup>
      <Switch defaultSelected description="Gilt sofort.">
        Benachrichtigungen aktivieren
      </Switch>
    </div>
  ),
};
