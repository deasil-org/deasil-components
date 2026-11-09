import type { Meta, StoryObj } from "@storybook/react";
import { Copy, Download, Pencil, Share2, Trash2 } from "lucide-react";
import { Button } from "react-aria-components";
import { SelectOption, SelectSection } from "../select/index.ts";
import { ListBox } from "../list-box/index.ts";
import { Menu, MenuItem, MenuItems, MenuSection, MenuSeparator, SubmenuTrigger } from "./index.ts";

const meta = {
  title: "Menu and ListBox",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: "flex", flexWrap: "wrap", gap: "var(--dc-space-4)", alignItems: "flex-start" } as const;
const stack = { display: "grid", gap: "var(--dc-space-5)", maxWidth: "24rem" } as const;

const FILE_ACTIONS = (
  <>
    <MenuItem id="rename" label="Rename" icon={Pencil} shortcut="F2" />
    <MenuItem id="copy" label="Copy link" icon={Copy} description="To the clipboard" shortcut="Ctrl+L" />
    <MenuSeparator />
    <MenuItem id="delete" label="Delete" icon={Trash2} tone="danger" shortcut="Del" />
  </>
);

export const MenuBasics: Story = {
  render: () => (
    <div style={row}>
      <Menu label="File actions" trigger={<Button>Actions</Button>}>
        {FILE_ACTIONS}
      </Menu>
      <Menu label="Account" trigger={<Button>Account</Button>} placement="bottom end">
        <MenuItems
          items={[
            { id: "profile", label: "Profile", href: "/profile" },
            { id: "billing", label: "Billing", description: "Plan and invoices", href: "/billing" },
            { id: "out", label: "Sign out", tone: "danger" },
          ]}
        />
      </Menu>
      <Menu label="Edit" trigger={<Button>With sections</Button>}>
        <MenuSection title="Edit">
          <MenuItem id="cut" label="Cut" shortcut="Ctrl+X" />
          <MenuItem id="paste" label="Paste" shortcut="Ctrl+V" />
        </MenuSection>
        <MenuSeparator />
        <MenuSection title="Danger zone">
          <MenuItem id="wipe" label="Clear all" tone="danger" />
        </MenuSection>
      </Menu>
    </div>
  ),
};

export const MenuOpen: Story = {
  render: () => (
    <Menu label="File actions" trigger={<Button>Actions</Button>} defaultOpen>
      {FILE_ACTIONS}
    </Menu>
  ),
};

export const MenuStates: Story = {
  render: () => (
    <div style={row}>
      <Menu label="Disabled item" trigger={<Button>Disabled item</Button>} disabledKeys={["copy"]}>
        {FILE_ACTIONS}
      </Menu>
      <Menu label="View" trigger={<Button>Single choice</Button>} selectionMode="single" defaultSelectedKeys={["list"]}>
        <MenuItem id="list" label="List" />
        <MenuItem id="grid" label="Grid" />
      </Menu>
      <Menu label="Columns" trigger={<Button>Several choices</Button>} selectionMode="multiple" defaultSelectedKeys={["name", "size"]}>
        <MenuItem id="name" label="Name" />
        <MenuItem id="size" label="Size" />
        <MenuItem id="date" label="Date" />
      </Menu>
    </div>
  ),
};

export const Submenus: Story = {
  render: () => (
    <Menu label="Document" trigger={<Button>Document</Button>}>
      <MenuItem id="rename" label="Rename" icon={Pencil} />
      <SubmenuTrigger id="share" label="Share" icon={Share2}>
        <MenuItem id="email" label="Email" />
        <MenuItem id="link" label="Copy link" />
        <SubmenuTrigger id="more" label="More">
          <MenuItem id="slack" label="Chat" />
        </SubmenuTrigger>
      </SubmenuTrigger>
      <SubmenuTrigger id="export" label="Export" icon={Download}>
        <MenuItem id="pdf" label="PDF" />
        <MenuItem id="csv" label="CSV" />
      </SubmenuTrigger>
      <MenuSeparator />
      <MenuItem id="delete" label="Delete" icon={Trash2} tone="danger" />
    </Menu>
  ),
};

/** At 600px and narrower the menu is a bottom sheet, and a submenu replaces it in the sheet with a back item. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={row}>
      <Menu label="Document" trigger={<Button>Document</Button>}>
        <MenuItem id="rename" label="Rename" icon={Pencil} />
        <SubmenuTrigger id="share" label="Share" icon={Share2}>
          <MenuItem id="email" label="Email" />
          <MenuItem id="link" label="Copy link" />
        </SubmenuTrigger>
        <MenuItem id="delete" label="Delete" icon={Trash2} tone="danger" />
      </Menu>
    </div>
  ),
};

export const ListBoxBasics: Story = {
  render: () => (
    <div style={stack}>
      <ListBox
        label="Country"
        items={[
          { id: "ca", label: "Canada", description: "North America" },
          { id: "fr", label: "France", description: "Europe" },
          { id: "br", label: "Brazil", description: "South America" },
        ]}
      />
      <ListBox label="Region" selectionMode="single" defaultSelectedKeys={["fr"]}>
        <SelectSection title="Americas">
          <SelectOption id="ca" label="Canada" />
          <SelectOption id="br" label="Brazil" />
        </SelectSection>
        <SelectSection title="Europe">
          <SelectOption id="fr" label="France" />
          <SelectOption id="de" label="Germany" />
        </SelectSection>
      </ListBox>
      <ListBox label="Channels" selectionMode="multiple" defaultSelectedKeys={["email", "chat"]} disabledKeys={["web"]}>
        <SelectOption id="email" label="Email" />
        <SelectOption id="chat" label="Chat" />
        <SelectOption id="web" label="Web" />
      </ListBox>
    </div>
  ),
};
