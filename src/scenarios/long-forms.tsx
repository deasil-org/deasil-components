import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "../button/index.ts";
import { Checkbox, CheckboxGroup, Radio, RadioGroup, Switch } from "../check/index.ts";
import { Fieldset, Form, FormActions, FormMessage } from "../form/index.ts";
import { useStrings } from "../i18n/index.ts";
import { ProgressBar } from "../progress/index.ts";
import { Select } from "../select/index.ts";
import { TextField } from "../text-field/index.ts";
import type { ScenarioProps } from "./auth.tsx";
import { column, useErrorSummary, useSubmission } from "./support.tsx";

const COUNTRIES = [
  { id: "ca", label: "Canada" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
  { id: "br", label: "Brazil" },
];

const DESCRIPTION_LIMIT = 280;

/**
 * A long form split into Fieldsets. The description has a soft limit: pasted
 * text is kept, the count turns red and the field reports an error, so nothing
 * is cut without the person knowing. The postal code, a short code with a hard
 * format, keeps the browser's own `maxLength`.
 */
export function LongForm({ delay = 600 }: ScenarioProps) {
  const t = useStrings();
  const form = useRef<HTMLFormElement>(null);
  const summary = useErrorSummary(form);
  const { pending, run } = useSubmission(delay);
  const [description, setDescription] = useState("");
  const [sent, setSent] = useState(false);
  const over = description.length > DESCRIPTION_LIMIT;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    summary.clear();
    setSent(false);
    await run();
    setSent(true);
  }
  return (
    <Form ref={form} onSubmit={submit} isPending={pending} lockWhilePending style={column}>
      {summary.errors.length > 0 ? (
        <FormMessage tone="danger" title="Fix these to send the form" errors={summary.errors} />
      ) : null}
      {sent ? <FormMessage tone="success" title="The form was sent" /> : null}
      <Fieldset legend="About the business" description="Shown on your public page.">
        <TextField label="Business name" name="business" isRequired />
        <TextField
          label="Description"
          name="description"
          multiline
          value={description}
          onChange={setDescription}
          validate={(value) =>
            value.length > DESCRIPTION_LIMIT ? t("validation.tooLong", { max: DESCRIPTION_LIMIT }) : null
          }
          description={
            <span aria-live="polite" style={over ? { color: "var(--dc-color-danger)" } : undefined}>
              {t("characterCount", { count: description.length, max: DESCRIPTION_LIMIT })}
            </span>
          }
        />
      </Fieldset>
      <Fieldset legend="Address">
        <TextField label="Street" name="street" autoComplete="street-address" />
        <TextField label="City" name="city" autoComplete="address-level2" />
        <Select label="Country" name="country" items={COUNTRIES} />
        <TextField label="Postal code" name="postal" maxLength={10} autoComplete="postal-code" />
      </Fieldset>
      <Fieldset legend="Contact">
        <TextField label="Email" name="email" type="email" isRequired autoComplete="email" />
        <TextField label="Phone" name="phone" type="tel" necessity="optional" autoComplete="tel" />
        <RadioGroup label="Best time to call" name="time" defaultValue="any">
          <Radio value="morning">Morning</Radio>
          <Radio value="afternoon">Afternoon</Radio>
          <Radio value="any">Any time</Radio>
        </RadioGroup>
      </Fieldset>
      <Fieldset legend="Updates">
        <CheckboxGroup label="Topics" name="topics">
          <Checkbox value="product">Product news</Checkbox>
          <Checkbox value="tips">Tips</Checkbox>
        </CheckboxGroup>
        <Switch name="digest">Send a monthly digest</Switch>
      </Fieldset>
      <FormActions>
        <Button type="submit">Send</Button>
      </FormActions>
    </Form>
  );
}

interface Answers {
  name: string;
  email: string;
  plan: string;
  updates: boolean;
}

const PLANS = [
  { id: "free", label: "Free" },
  { id: "team", label: "Team" },
];

const STEPS = ["Account", "Plan", "Review"] as const;

/**
 * A multi-step form. Each step checks its own fields before Next, and what was
 * entered is kept when going Back and forward again. Focus moves to the step's
 * heading as the step changes.
 */
export function MultiStep({ delay = 600 }: ScenarioProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ name: "", email: "", plan: "free", updates: false });
  const [done, setDone] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const { pending, run } = useSubmission(delay);

  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step, done]);

  /** What the current step's fields hold. Review has none. */
  const read = (): Partial<Answers> => {
    if (!form.current) return {};
    const data = new FormData(form.current);
    if (step === 0) return { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? "") };
    if (step === 1) return { plan: String(data.get("plan") ?? "free"), updates: data.get("updates") === "on" };
    return {};
  };
  const go = (next: number) => {
    moved.current = true;
    setAnswers((was) => ({ ...was, ...read() }));
    setStep(next);
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < STEPS.length - 1) {
      go(step + 1);
      return;
    }
    await run();
    moved.current = true;
    setDone(true);
  }

  if (done) {
    return (
      <div style={column}>
        <h2 ref={heading} tabIndex={-1} style={{ margin: 0 }}>
          All done
        </h2>
        <FormMessage tone="success" title={`Welcome, ${answers.name}`} />
      </div>
    );
  }

  return (
    <div style={column}>
      <ProgressBar
        label={`Step ${step + 1} of ${STEPS.length}`}
        value={step + 1}
        minValue={0}
        maxValue={STEPS.length}
        hideValue
      />
      <h2 ref={heading} tabIndex={-1} style={{ margin: 0 }}>
        {STEPS[step]}
      </h2>
      <Form key={step} ref={form} onSubmit={submit} isPending={pending} lockWhilePending style={column}>
        {step === 0 ? (
          <>
            <TextField label="Name" name="name" isRequired defaultValue={answers.name} />
            <TextField label="Email" name="email" type="email" isRequired defaultValue={answers.email} />
          </>
        ) : null}
        {step === 1 ? (
          <>
            <RadioGroup label="Plan" name="plan" defaultValue={answers.plan}>
              {PLANS.map((plan) => (
                <Radio key={plan.id} value={plan.id}>
                  {plan.label}
                </Radio>
              ))}
            </RadioGroup>
            <Switch name="updates" defaultSelected={answers.updates}>
              Send me product updates
            </Switch>
          </>
        ) : null}
        {step === 2 ? (
          <dl style={{ margin: 0, display: "grid", gap: "var(--dc-space-2)" }}>
            <dt>Name</dt>
            <dd style={{ margin: 0 }}>{answers.name}</dd>
            <dt>Email</dt>
            <dd style={{ margin: 0 }}>{answers.email}</dd>
            <dt>Plan</dt>
            <dd style={{ margin: 0 }}>{PLANS.find((plan) => plan.id === answers.plan)?.label}</dd>
            <dt>Product updates</dt>
            <dd style={{ margin: 0 }}>{answers.updates ? "Yes" : "No"}</dd>
          </dl>
        ) : null}
        <FormActions>
          {step > 0 ? (
            <Button variant="outlined" tone="neutral" isDisabled={pending} onPress={() => go(step - 1)}>
              Back
            </Button>
          ) : null}
          <Button type="submit">{step < STEPS.length - 1 ? "Next" : "Finish"}</Button>
        </FormActions>
      </Form>
    </div>
  );
}
