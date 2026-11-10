import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "../button/index.ts";
import { Switch } from "../check/index.ts";
import { Form, FormActions, FormMessage } from "../form/index.ts";
import { Select } from "../select/index.ts";
import { TextField } from "../text-field/index.ts";
import type { ScenarioProps } from "./auth.tsx";
import { column, useSubmission } from "./support.tsx";

interface Settings {
  name: string;
  bio: string;
  zone: string;
  summary: boolean;
}

const ZONES = [
  { id: "utc", label: "UTC" },
  { id: "toronto", label: "Toronto" },
  { id: "paris", label: "Paris" },
  { id: "sao-paulo", label: "São Paulo" },
];

const START: Settings = {
  name: "Avery Stone",
  bio: "I keep the weekly reports.",
  zone: "toronto",
  summary: true,
};

const same = (a: Settings, b: Settings) =>
  a.name === b.name && a.bio === b.bio && a.zone === b.zone && a.summary === b.summary;

/**
 * A page that edits values already saved. Save stays off until something
 * differs from what was saved, Cancel puts the saved values back, and a
 * confirmation is announced when a save goes through.
 */
export function SettingsEdit({ delay = 600, onSave }: ScenarioProps & { onSave?: (values: Settings) => void }) {
  const form = useRef<HTMLFormElement>(null);
  const [saved, setSaved] = useState(START);
  const [draft, setDraft] = useState(START);
  const [confirmed, setConfirmed] = useState(false);
  const [refocus, setRefocus] = useState(0);
  const { pending, run } = useSubmission(delay);
  const changed = !same(saved, draft);
  const edit = (change: Partial<Settings>) => {
    setConfirmed(false);
    setDraft((was) => ({ ...was, ...change }));
  };

  // Save and Cancel turn themselves off once they have done their job, which
  // would drop focus to the page, so it goes back to the first field.
  useEffect(() => {
    if (refocus > 0) form.current?.querySelector("input")?.focus();
  }, [refocus]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave?.(draft);
    await run();
    setSaved(draft);
    setConfirmed(true);
    setRefocus((count) => count + 1);
  }

  return (
    <Form ref={form} onSubmit={save} isPending={pending} lockWhilePending style={column}>
      {confirmed ? <FormMessage tone="success" title="Your settings were saved" /> : null}
      <TextField label="Display name" name="name" isRequired value={draft.name} onChange={(name) => edit({ name })} />
      <TextField
        label="About you"
        name="bio"
        multiline
        description="Shown on your profile."
        value={draft.bio}
        onChange={(bio) => edit({ bio })}
      />
      <Select
        label="Time zone"
        name="zone"
        items={ZONES}
        selectedKey={draft.zone}
        onSelectionChange={(key) => edit({ zone: String(key) })}
      />
      <Switch name="summary" isSelected={draft.summary} onChange={(summary) => edit({ summary })}>
        Email me a weekly summary
      </Switch>
      <FormActions>
        <Button type="submit" isDisabled={!changed}>
          Save changes
        </Button>
        <Button
          variant="outlined"
          tone="neutral"
          isDisabled={!changed || pending}
          onPress={() => {
            setDraft(saved);
            setConfirmed(false);
            setRefocus((count) => count + 1);
          }}
        >
          Cancel
        </Button>
      </FormActions>
    </Form>
  );
}

/**
 * One value edited in place: shown as text with an Edit button, then as a
 * field with Save and Cancel. Escape cancels, and focus returns to Edit.
 */
export function InlineEdit({ delay = 400 }: ScenarioProps) {
  const [value, setValue] = useState("Quarterly report");
  const [editing, setEditing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const leaving = useRef(false);
  const { pending, run } = useSubmission(delay);

  useEffect(() => {
    if (!editing && leaving.current) {
      leaving.current = false;
      editButton.current?.focus();
    }
  }, [editing]);

  const stop = () => {
    leaving.current = true;
    setEditing(false);
  };

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get("name") ?? "");
    await run();
    setValue(next);
    setConfirmed(true);
    stop();
  }

  return (
    <div style={column}>
      {editing ? (
        <div
          onKeyDown={(event) => {
            if (event.key === "Escape" && !pending) stop();
          }}
        >
          <Form onSubmit={save} isPending={pending} lockWhilePending style={column}>
            <TextField label="Report name" name="name" isRequired autoFocus defaultValue={value} />
            <FormActions>
              <Button type="submit">Save</Button>
              <Button variant="outlined" tone="neutral" isDisabled={pending} onPress={stop}>
                Cancel
              </Button>
            </FormActions>
          </Form>
        </div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: "var(--dc-space-3)", flexWrap: "wrap" }}>
          <p style={{ margin: 0 }}>
            <span style={{ color: "var(--dc-color-text-muted)" }}>Report name: </span>
            <strong>{value}</strong>
          </p>
          <Button
            ref={editButton}
            variant="plain"
            tone="neutral"
            size="sm"
            aria-label="Edit report name"
            onPress={() => {
              setConfirmed(false);
              setEditing(true);
            }}
          >
            Edit
          </Button>
        </div>
      )}
      {confirmed && !editing ? <FormMessage tone="success" title="Report name saved" /> : null}
    </div>
  );
}
