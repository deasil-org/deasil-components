import type { Meta, StoryObj } from "@storybook/react";
import { Button, Link } from "../button/index.ts";
import { TextField } from "../text-field/index.ts";
import { AuthLayout } from "./auth-layout.tsx";

const meta = {
  title: "AuthLayout",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const logo = <a href="#home">Acme</a>;

const form = (
  <form style={{ display: "grid", gap: "1rem" }}>
    <TextField label="Email" type="email" />
    <TextField label="Password" type="password" />
    <Button type="submit">Sign in</Button>
  </form>
);

export const Default: Story = {
  render: () => (
    <AuthLayout logo={logo} title="Sign in" description="Use your account details to continue.">
      {form}
    </AuthLayout>
  ),
};

export const WithAsideAndFooter: Story = {
  render: () => (
    <AuthLayout
      logo={logo}
      title="Create an account"
      description="It takes a minute."
      aside={
        <ul>
          <li>Reports in one place</li>
          <li>Shared with your team</li>
        </ul>
      }
      footer={<Link href="#help">Help</Link>}
    >
      {form}
    </AuthLayout>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <AuthLayout
      logo={logo}
      title="Konto erstellen und Berichte teilen"
      description="Verwenden Sie die Zugangsdaten Ihres Kontos, um fortzufahren."
      aside={<p>Berichtsübersichten, gemeinsame Arbeitsbereiche und Einladungen für das gesamte Team.</p>}
      footer={<Link href="#help">Hilfe und Kontakt</Link>}
    >
      {form}
    </AuthLayout>
  ),
};
