import type { Meta, StoryObj } from "@storybook/react";
import { useId, useState } from "react";
import { Button } from "../button/index.ts";
import { Checkbox } from "../check/index.ts";
import { Select } from "../select/index.ts";
import { TextField } from "../text-field/index.ts";
import { CodeField } from "./code-field.tsx";
import { Fieldset } from "./fieldset.tsx";
import { Form } from "./form.tsx";
import { FormActions } from "./form-actions.tsx";
import { FormMessage } from "./form-message.tsx";

const meta = {
  title: "Form",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const column = { maxWidth: "32rem", display: "grid", gap: "var(--dc-space-5)" } as const;

const COUNTRIES = [
  { id: "ca", label: "Canada" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
];

function SignUp({ labelPlacement }: { labelPlacement?: "top" | "side" }) {
  return (
    <Form
      labelPlacement={labelPlacement}
      onSubmit={(event) => event.preventDefault()}
      style={labelPlacement === "side" ? { maxWidth: "48rem" } : column}
    >
      <TextField label="Name" name="name" isRequired necessity="required" />
      <TextField
        label="Email"
        name="email"
        type="email"
        isRequired
        necessity="required"
        description="We write only to this address."
      />
      <TextField label="Password" name="password" type="password" isRequired minLength={8} />
      <Select label="Country" name="country" items={COUNTRIES} isRequired />
      <Checkbox name="terms" isRequired>
        I accept the terms
      </Checkbox>
      <FormActions>
        <Button type="submit">Create account</Button>
        <Button type="reset" variant="plain">
          Clear
        </Button>
      </FormActions>
    </Form>
  );
}

export const ErrorsOnBlurOrSubmit: Story = {
  name: "Errors on blur or submit",
  render: () => <SignUp />,
};

export const LabelsBeside: Story = {
  name: "Labels beside the fields (960px and up)",
  render: () => <SignUp labelPlacement="side" />,
};

export const SummaryAndLinks: Story = {
  name: "Summary of errors",
  render: function Render() {
    const nameId = useId();
    const emailId = useId();
    return (
      <div style={column}>
        <FormMessage
          tone="danger"
          title="Two fields need attention"
          errors={[
            { fieldId: nameId, message: "Fill in your name" },
            { fieldId: emailId, message: "Enter an email address like name@example.com" },
          ]}
        />
        <TextField id={nameId} label="Name" isInvalid errorMessage="Fill in your name" />
        <TextField id={emailId} label="Email" isInvalid errorMessage="Enter an email address like name@example.com" />
      </div>
    );
  },
};

export const Success: Story = {
  render: () => <FormMessage tone="success" title="Your changes were saved." />,
};

function ServerErrors() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  return (
    <Form
      validationErrors={errors}
      onSubmit={(event) => {
        event.preventDefault();
        setErrors({ email: "That address already has an account." });
      }}
      style={column}
    >
      <TextField label="Email" name="email" type="email" defaultValue="ada@example.com" />
      <FormActions>
        <Button type="submit">Create account</Button>
      </FormActions>
    </Form>
  );
}

export const ServerErrorsOnTheirFields: Story = {
  name: "Server errors on their fields",
  render: () => <ServerErrors />,
};

function Pending({ lock }: { lock: boolean }) {
  const [pending, setPending] = useState(true);
  return (
    <Form
      isPending={pending}
      lockWhilePending={lock}
      onSubmit={(event) => {
        event.preventDefault();
        setPending(true);
      }}
      style={column}
    >
      <TextField label="Name" name="name" defaultValue="Ada Lovelace" />
      <FormActions>
        <Button type="submit">Save</Button>
        <Button type="button" variant="plain" onPress={() => setPending(false)}>
          Stop
        </Button>
      </FormActions>
    </Form>
  );
}

export const PendingStaysEditable: Story = {
  name: "Pending, fields stay editable",
  render: () => <Pending lock={false} />,
};

export const PendingLocked: Story = {
  name: "Pending, fields locked",
  render: () => <Pending lock />,
};

export const Fieldsets: Story = {
  render: () => (
    <Form onSubmit={(event) => event.preventDefault()} style={column}>
      <Fieldset legend="Profile" description="Shown on your public page.">
        <TextField label="Display name" name="display" />
        <TextField label="Bio" name="bio" multiline maxLength={160} />
      </Fieldset>
      <Fieldset legend="Billing address">
        <TextField label="Street" name="street" />
        <Select label="Country" name="country" items={COUNTRIES} />
      </Fieldset>
      <FormActions align="end">
        <Button variant="plain" type="button">
          Cancel
        </Button>
        <Button type="submit">Save</Button>
      </FormActions>
    </Form>
  ),
};

export const CodeFields: Story = {
  render: () => (
    <Form onSubmit={(event) => event.preventDefault()} style={column}>
      <CodeField name="code" label="Authentication code" description="From your authenticator app." />
      <CodeField name="code-2" label="Wrong code" errorMessage="That code was not right. Try again." />
      <CodeField name="code-3" label="Sends itself" autoSubmit />
      <FormActions>
        <Button type="submit">Verify</Button>
      </FormActions>
    </Form>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <Form onSubmit={(event) => event.preventDefault()} style={{ maxWidth: "20rem", display: "grid", gap: "var(--dc-space-5)" }}>
      <FormMessage tone="danger" title="Check these fields" errors={[{ fieldId: "none", message: "Fill in your name" }]} />
      <Fieldset legend="Account">
        <TextField label="Name" name="name" isRequired />
        <Select label="Country" name="country" items={COUNTRIES} isRequired />
      </Fieldset>
      <FormActions align="end">
        <Button type="submit">Create account</Button>
        <Button type="button" variant="outlined" tone="neutral">
          Cancel
        </Button>
      </FormActions>
    </Form>
  ),
};
