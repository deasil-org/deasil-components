import { useState, type FormEvent } from "react";
import { Button } from "../button/index.ts";
import { Switch } from "../check/index.ts";
import { AlertDialog, Drawer, Modal } from "../dialog/index.ts";
import { Form, FormActions, FormMessage } from "../form/index.ts";
import { Select } from "../select/index.ts";
import { TextField } from "../text-field/index.ts";
import type { ScenarioProps } from "./auth.tsx";
import { column, useSubmission } from "./support.tsx";

const ROLES = [
  { id: "viewer", label: "Viewer" },
  { id: "editor", label: "Editor" },
  { id: "admin", label: "Administrator" },
];

/**
 * The invitation form inside an overlay. It closes when the invitation goes
 * through; Cancel closes it without sending.
 */
function InviteForm({ close, onSent, delay }: { close: () => void; onSent: (email: string) => void; delay: number }) {
  const { pending, run } = useSubmission(delay);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "");
    await run();
    onSent(email);
    close();
  }
  return (
    <Form onSubmit={submit} isPending={pending} lockWhilePending style={column}>
      <TextField label="Email" name="email" type="email" isRequired autoFocus autoComplete="off" />
      <Select label="Role" name="role" items={ROLES} defaultSelectedKey="viewer" />
      <Switch name="welcome" defaultSelected>
        Send a welcome message
      </Switch>
      <FormActions align="end">
        <Button variant="outlined" tone="neutral" isDisabled={pending} onPress={close}>
          Cancel
        </Button>
        <Button type="submit">Send invitation</Button>
      </FormActions>
    </Form>
  );
}

/** A form in a Modal, or in a Drawer, which becomes a bottom panel on a phone. */
export function FormInOverlay({ kind, delay = 600 }: ScenarioProps & { kind: "modal" | "drawer" }) {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const trigger = <Button>Invite a teammate</Button>;
  const body = ({ close }: { close: () => void }) => <InviteForm close={close} onSent={setSentTo} delay={delay} />;
  return (
    <div style={column}>
      {sentTo ? <FormMessage tone="success" title={`Invitation sent to ${sentTo}`} /> : null}
      {kind === "modal" ? (
        <Modal title="Invite a teammate" trigger={trigger}>
          {body}
        </Modal>
      ) : (
        <Drawer title="Invite a teammate" trigger={trigger}>
          {body}
        </Drawer>
      )}
    </div>
  );
}

const SITE = "example-site";

/** A destructive action that asks for the site's name before it goes ahead. */
export function TypeTheName() {
  const [deleted, setDeleted] = useState(false);
  return (
    <div style={column}>
      {deleted ? (
        <FormMessage tone="success" title={`${SITE} was deleted`} />
      ) : (
        <p style={{ margin: 0 }}>
          Site: <strong>{SITE}</strong>
        </p>
      )}
      <AlertDialog
        title="Delete this site?"
        confirmLabel="Delete site"
        confirmText={SITE}
        onConfirm={() => setDeleted(true)}
        trigger={
          <Button variant="outlined" tone="danger" isDisabled={deleted}>
            Delete site
          </Button>
        }
      >
        This removes the site and everything in it. It cannot be undone.
      </AlertDialog>
    </div>
  );
}
