import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "../button/index.ts";
import { Checkbox } from "../check/index.ts";
import { Form, FormActions, FormMessage } from "../form/index.ts";
import { TextField } from "../text-field/index.ts";
import { PasswordField, column, useErrorSummary, useSubmission, type Summary } from "./support.tsx";

const values = (event: FormEvent<HTMLFormElement>) =>
  Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;

export interface ScenarioProps {
  /** How long the pretend server takes, in milliseconds. */
  delay?: number;
}

/**
 * Sign in. A wrong password (try `wrong-password`) comes back from the pretend
 * server as an error on the password field.
 */
export function SignIn({ delay = 600 }: ScenarioProps) {
  const { pending, run } = useSubmission(delay);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({});
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = values(event);
    setSummary(null);
    setServerErrors({});
    await run();
    if (data.password === "wrong-password") {
      setServerErrors({ password: "That email and password do not match. Check them and try again." });
      setSummary({ tone: "danger", title: "Could not sign in" });
    } else {
      setSummary({ tone: "success", title: "Signed in" });
    }
  }
  return (
    <Form onSubmit={submit} isPending={pending} lockWhilePending validationErrors={serverErrors} style={column}>
      {summary ? <FormMessage tone={summary.tone} title={summary.title} /> : null}
      <TextField label="Email" name="email" type="email" isRequired autoComplete="email" />
      <PasswordField label="Password" name="password" isRequired autoComplete="current-password" />
      <Checkbox name="remember">Keep me signed in on this device</Checkbox>
      <FormActions>
        <Button type="submit">Sign in</Button>
      </FormActions>
    </Form>
  );
}

/** Sign up, with a strength hint and, on a failed submit, a summary that links to each error. */
export function SignUp({ delay = 600 }: ScenarioProps) {
  const form = useRef<HTMLFormElement>(null);
  const summaryErrors = useErrorSummary(form);
  const { pending, run } = useSubmission(delay);
  const [created, setCreated] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = values(event);
    summaryErrors.clear();
    setCreated(null);
    await run();
    setCreated(data.name ?? "");
  }
  return (
    <Form ref={form} onSubmit={submit} isPending={pending} lockWhilePending style={column}>
      {summaryErrors.errors.length > 0 ? (
        <FormMessage tone="danger" title="Fix these to create your account" errors={summaryErrors.errors} />
      ) : null}
      {created !== null ? <FormMessage tone="success" title={`Account created for ${created}`} /> : null}
      <TextField label="Name" name="name" isRequired autoComplete="name" />
      <TextField label="Email" name="email" type="email" isRequired autoComplete="email" />
      <PasswordField
        label="Password"
        name="password"
        isRequired
        minLength={8}
        showStrength
        autoComplete="new-password"
      />
      <Checkbox name="terms" isRequired>
        I accept the terms
      </Checkbox>
      <FormActions>
        <Button type="submit">Create account</Button>
      </FormActions>
    </Form>
  );
}

/** Password reset: ask for a link, then (as if the link was followed) choose a new password. */
export function PasswordReset({ delay = 600 }: ScenarioProps) {
  const headingId = useId();
  const [stage, setStage] = useState<"request" | "sent" | "choose" | "done">("request");
  const [password, setPassword] = useState("");
  const { pending, run } = useSubmission(delay);
  async function request(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run();
    setStage("sent");
  }
  async function choose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await run();
    setStage("done");
  }
  return (
    <div style={column}>
      <h2 id={headingId} style={{ margin: 0 }}>
        {stage === "request" || stage === "sent" ? "Reset your password" : "Choose a new password"}
      </h2>
      {stage === "request" ? (
        <Form onSubmit={request} isPending={pending} lockWhilePending style={column} aria-labelledby={headingId}>
          <TextField
            label="Email"
            name="email"
            type="email"
            isRequired
            autoComplete="email"
            description="We send a link to this address."
          />
          <FormActions>
            <Button type="submit">Send the link</Button>
          </FormActions>
        </Form>
      ) : null}
      {stage === "sent" ? (
        <>
          <FormMessage tone="success" title="Check your email for the link" />
          <FormActions>
            <Button variant="outlined" tone="neutral" onPress={() => setStage("choose")}>
              I have the link
            </Button>
          </FormActions>
        </>
      ) : null}
      {stage === "choose" ? (
        <Form onSubmit={choose} isPending={pending} lockWhilePending style={column} aria-labelledby={headingId}>
          <PasswordField
            label="New password"
            name="password"
            isRequired
            minLength={8}
            showStrength
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
          />
          <PasswordField
            label="Repeat the new password"
            name="confirm"
            isRequired
            autoComplete="new-password"
            validate={(value) => (value === password ? null : "Enter the same password as above")}
          />
          <FormActions>
            <Button type="submit">Change password</Button>
          </FormActions>
        </Form>
      ) : null}
      {stage === "done" ? <FormMessage tone="success" title="Your password was changed" /> : null}
    </div>
  );
}
