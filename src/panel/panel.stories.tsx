import type { Meta, StoryObj } from "@storybook/react";
import { Button, LinkButton } from "../button/index.ts";
import { Table } from "../table/index.ts";
import { Text } from "../typography/index.ts";
import { Panel } from "./panel.tsx";

const meta = {
  title: "Panel",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const TOKENS = [
  { id: "a", name: "Laptop", created: "12 Nov 2026" },
  { id: "b", name: "Build server", created: "3 Oct 2026" },
];

export const Plain: Story = {
  render: () => (
    <Panel heading="Connect a client">
      <Text>Give your assistant the address below, then sign in when it asks.</Text>
    </Panel>
  ),
};

export const WithActions: Story = {
  render: () => (
    <Panel
      heading="Members"
      actions={
        <LinkButton href="#invite" variant="outlined" size="sm">
          Invite
        </LinkButton>
      }
    >
      <Text>Five people, counting open invitations.</Text>
    </Panel>
  ),
};

export const Raised: Story = {
  render: () => (
    <Panel heading="Plan" surface="raised">
      <Text>Free trial, free until paid plans open.</Text>
    </Panel>
  ),
};

export const WithTable: Story = {
  render: () => (
    <Panel heading="Your tokens">
      <Table
        caption="Tokens, newest first"
        captionHidden
        columns={[
          { id: "name", label: "Name" },
          { id: "created", label: "Created" },
        ]}
        rows={TOKENS}
        rowKey={(token) => token.id}
        cell={(token, column) => (column === "name" ? token.name : token.created)}
      />
    </Panel>
  ),
};

export const Danger: Story = {
  render: () => (
    <Panel heading="Delete the account" tone="danger">
      <Text>Its projects, members and data go for good.</Text>
      <Button tone="danger">Delete the account</Button>
    </Panel>
  ),
};
