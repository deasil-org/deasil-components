import type { Meta, StoryObj } from "@storybook/react";
import { Info, Save, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "../button/index.ts";
import { Icon } from "../icons/index.ts";
import { ComboBox, Select } from "../select/index.ts";
import { TextField } from "../text-field/index.ts";
import { AlertDialog, Dialog, Drawer, Modal, Popover, Tooltip } from "./index.ts";

const meta = {
  title: "Dialog, Modal, Drawer, Popover and Tooltip",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: "flex", flexWrap: "wrap", gap: "var(--dc-space-4)", alignItems: "flex-start" } as const;
const stack = { display: "grid", gap: "var(--dc-space-4)" } as const;

const COUNTRIES = [
  { id: "ca", label: "Canada" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
  { id: "br", label: "Brazil" },
];

const lorem =
  "Everything that is saved here applies to the whole workspace. Changes are applied straight away and " +
  "can be reverted from the history.";

export const ModalSizes: Story = {
  render: () => (
    <div style={row}>
      {(["sm", "md", "lg"] as const).map((size) => (
        <Modal key={size} title={`Edit profile (${size})`} size={size} trigger={<Button variant="outlined" tone="neutral">Open {size}</Button>}>
          <div style={stack}>
            <p>{lorem}</p>
            <TextField label="Display name" />
          </div>
        </Modal>
      ))}
      <Modal title="Hidden title" hideTitle trigger={<Button variant="outlined" tone="neutral">Hidden title</Button>}>
        <p>The dialog is named for assistive technology; no heading is drawn.</p>
      </Modal>
      <Modal title="Scrolls" trigger={<Button variant="outlined" tone="neutral">Long content</Button>}>
        {Array.from({ length: 24 }, (_, index) => (
          <p key={index}>{lorem}</p>
        ))}
      </Modal>
    </div>
  ),
};

export const ModalOpen: Story = {
  render: () => (
    <Modal title="Edit profile" trigger={<Button>Open</Button>} defaultOpen>
      {({ close }) => (
        <div style={stack}>
          <p>{lorem}</p>
          <TextField label="Display name" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "var(--dc-space-2)" }}>
            <Button variant="outlined" tone="neutral" onPress={close}>
              Cancel
            </Button>
            <Button onPress={close}>
              <Icon icon={Save} size="sm" />
              Save
            </Button>
          </div>
        </div>
      )}
    </Modal>
  ),
};

export const Dialogs: Story = {
  render: () => (
    <div style={{ maxWidth: "28rem" }}>
      <Dialog title="A dialog on the page" showClose>
        <p>The content of a dialog, drawn without an overlay.</p>
      </Dialog>
    </div>
  ),
};

export const AlertDialogs: Story = {
  render: () => (
    <div style={row}>
      <AlertDialog
        title="Delete this report?"
        trigger={<Button variant="outlined" tone="danger">Delete report</Button>}
        confirmLabel="Delete report"
        onConfirm={() => {}}
      >
        The report and its schedule are removed. This cannot be undone.
      </AlertDialog>
      <AlertDialog
        title="Delete my-site?"
        trigger={<Button variant="outlined" tone="danger">With confirmation</Button>}
        confirmLabel="Delete site"
        onConfirm={() => {}}
        confirmText="my-site"
      >
        Every page view recorded for this site is removed. This cannot be undone.
      </AlertDialog>
      <AlertDialog
        title="Publish changes?"
        trigger={<Button variant="outlined" tone="neutral">Accent tone</Button>}
        confirmLabel="Publish"
        tone="accent"
        onConfirm={() => {}}
      >
        Visitors see the new version straight away.
      </AlertDialog>
    </div>
  ),
};

export const AlertDialogOpen: Story = {
  render: () => (
    <AlertDialog
      title="Delete my-site?"
      trigger={<Button tone="danger">Delete</Button>}
      confirmLabel="Delete site"
      onConfirm={() => {}}
      confirmText="my-site"
      defaultOpen
    >
      <Icon icon={Trash2} size="sm" /> Every page view recorded for this site is removed.
    </AlertDialog>
  ),
};

export const DrawerPlacements: Story = {
  render: () => (
    <div style={row}>
      {(["start", "end", "bottom"] as const).map((placement) => (
        <Drawer key={placement} title={`Filters (${placement})`} placement={placement} trigger={<Button variant="outlined" tone="neutral">{placement}</Button>}>
          <div style={stack}>
            <p>{lorem}</p>
            <Select label="Country" items={COUNTRIES} />
          </div>
        </Drawer>
      ))}
    </div>
  ),
};

export const DrawerOpen: Story = {
  render: () => (
    <Drawer title="Filters" trigger={<Button>Open</Button>} defaultOpen>
      <div style={stack}>
        <p>{lorem}</p>
        <Select label="Country" items={COUNTRIES} />
      </div>
    </Drawer>
  ),
};

export const Popovers: Story = {
  render: () => (
    <div style={row}>
      <Popover label="Share options" trigger={<Button variant="outlined" tone="neutral">Share</Button>}>
        {({ close }) => (
          <div style={stack}>
            <p>Anyone with the link can view this report.</p>
            <TextField label="Link" defaultValue="https://example.com/r/7" />
            <Button size="sm" onPress={close}>
              Done
            </Button>
          </div>
        )}
      </Popover>
      <Popover label="About this metric" placement="end" trigger={<Button variant="plain" tone="neutral" aria-label="About this metric"><Icon icon={Info} /></Button>}>
        <p>Visitors counts each browser once per day.</p>
      </Popover>
    </div>
  ),
};

export const PopoverOpen: Story = {
  render: () => (
    <Popover label="Share options" trigger={<Button>Share</Button>} defaultOpen>
      <p>Anyone with the link can view this report.</p>
    </Popover>
  ),
};

export const Tooltips: Story = {
  render: () => (
    <div style={row}>
      <Tooltip content="Save the draft">
        <Button variant="outlined" tone="neutral">Save</Button>
      </Tooltip>
      <Tooltip content="Open the settings">
        <Button variant="plain" tone="neutral" aria-label="Settings">
          <Icon icon={Info} />
        </Button>
      </Tooltip>
      <Tooltip content="A longer note wraps onto more lines when it needs more room than a tooltip allows." placement="bottom">
        <Button variant="outlined" tone="neutral">Long note</Button>
      </Tooltip>
    </div>
  ),
};

function Controlled() {
  const [open, setOpen] = useState(false);
  return (
    <div style={stack}>
      <Button onPress={() => setOpen(true)}>Open</Button>
      <Modal title="Controlled" isOpen={open} onOpenChange={setOpen}>
        <p>{lorem}</p>
      </Modal>
      <p>Open: {String(open)}</p>
    </div>
  );
}

export const ControlledModal: Story = { render: () => <Controlled /> };

/** At 600px and narrower the modal fills the screen, the drawer is a bottom panel and a field inside opens its own sheet above. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={row}>
      <Modal title="Address" trigger={<Button>Modal with ComboBox</Button>}>
        <div style={stack}>
          <ComboBox label="Country" items={COUNTRIES} />
        </div>
      </Modal>
      <Drawer title="Filters" trigger={<Button>Drawer with Select</Button>}>
        <div style={stack}>
          <Select label="Country" items={COUNTRIES} />
        </div>
      </Drawer>
    </div>
  ),
};
