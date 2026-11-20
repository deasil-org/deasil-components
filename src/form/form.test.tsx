import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState, type FormEvent } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Button } from "../button/index.ts";
import { Checkbox, CheckboxGroup, Switch } from "../check/index.ts";
import { STRINGS } from "../i18n/index.ts";
import { ComboBox, Select } from "../select/index.ts";
import { TextField } from "../text-field/index.ts";
import { validationMessage } from "../shared/validation-message.ts";
import { CodeField } from "./code-field.tsx";
import { Fieldset } from "./fieldset.tsx";
import { Form } from "./form.tsx";
import { FormActions } from "./form-actions.tsx";
import { FormMessage } from "./form-message.tsx";

const css = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
const FORM_CSS = css("form.css");

function mockMedia(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => vi.unstubAllGlobals());

const EN = STRINGS.en;
const COUNTRIES = [
  { id: "ca", label: "Canada" },
  { id: "fr", label: "France" },
];

describe("Form: when errors appear", () => {
  const emailForm = (validationBehavior?: "aria" | "native") => (
    <Form validationBehavior={validationBehavior}>
      <TextField label="Email" name="email" type="email" />
      <Button type="submit">Send</Button>
    </Form>
  );

  it("shows no error while the first value is being typed", async () => {
    const user = userEvent.setup();
    render(emailForm());
    const input = screen.getByRole("textbox", { name: "Email" }) as HTMLInputElement;
    // "ab" is not an email address yet: the rule is broken by the partial value.
    await user.type(input, "ab");
    expect(input).toHaveFocus();
    expect(input).toHaveValue("ab");
    expect(input.validity.typeMismatch).toBe(true);
    expect(screen.queryByText(EN["validation.email"])).not.toBeInTheDocument();
    expect(input).not.toHaveAttribute("aria-invalid", "true");
    await user.tab();
    expect(screen.getByText(EN["validation.email"])).toBeInTheDocument();
  });

  it("defaults to React Aria's native behaviour, the one that defers errors to blur or submit", () => {
    const { container } = render(emailForm());
    expect(container.querySelector("form")).not.toHaveAttribute("novalidate");
  });

  it("with validationBehavior aria, a custom rule shows while typing and built-in constraints are not checked", async () => {
    const user = userEvent.setup();
    render(
      <Form validationBehavior="aria" onSubmit={(event) => event.preventDefault()}>
        <TextField label="Code" validate={(value) => (value.length < 4 ? "Too short" : null)} />
        <TextField label="Email" type="email" />
        <Button type="submit">Send</Button>
      </Form>,
    );
    await user.type(screen.getByRole("textbox", { name: "Code" }), "ab");
    expect(screen.getByText("Too short")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "Email" }), "ab");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.queryByText(EN["validation.email"])).not.toBeInTheDocument();
  });

  it("shows a custom validate result as returned, after blur", async () => {
    const user = userEvent.setup();
    render(
      <Form>
        <TextField label="Name" validate={(value) => (value === "root" ? "Pick another name" : null)} />
      </Form>,
    );
    await user.type(screen.getByRole("textbox", { name: "Name" }), "root");
    expect(screen.queryByText("Pick another name")).not.toBeInTheDocument();
    await user.tab();
    expect(screen.getByText("Pick another name")).toBeInTheDocument();
  });

  it("lets a field's own errorMessage win over the default", async () => {
    const user = userEvent.setup();
    render(
      <Form>
        <TextField label="Name" isRequired errorMessage="Tell us your name" />
        <Button type="submit">Send</Button>
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByText("Tell us your name")).toBeInTheDocument();
    expect(screen.queryByText(EN["validation.required"])).not.toBeInTheDocument();
  });
});

describe("Form: failed submit", () => {
  /** A form that collects each invalid field's id and shown message for a FormMessage. */
  function Harness({ onSubmit = vi.fn() }: { onSubmit?: (event: FormEvent) => void }) {
    const [errors, setErrors] = useState<{ fieldId: string; message: string }[]>([]);
    return (
      <Form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(event);
        }}
        onInvalid={() => undefined}
        ref={(form) => {
          form?.addEventListener(
            "invalid",
            () => {
              setTimeout(() => {
                const found = [...form.elements]
                  .filter((element) => (element as HTMLInputElement).validity?.valid === false)
                  .map((element) => {
                    const field = element.closest(".dc-field");
                    return {
                      fieldId: element.id,
                      message: field?.querySelector(".dc-field-error")?.textContent ?? "",
                    };
                  });
                setErrors(found);
              }, 0);
            },
            { once: true, capture: true },
          );
        }}
      >
        <FormMessage tone="danger" title="Check these fields" errors={errors} />
        <TextField label="Name" name="name" isRequired id="name" />
        <TextField label="Email" name="email" type="email" isRequired id="email" />
        <Button type="submit">Send</Button>
      </Form>
    );
  }

  it("submit focuses the first invalid field and lists every error", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    const alert = await screen.findByRole("alert");
    const links = await screen.findAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      expect.stringContaining(EN["validation.required"]),
      expect.stringContaining(EN["validation.required"]),
    ]);
    expect(alert).toHaveTextContent("Check these fields");
    // Each message is shown on its own field as well.
    expect(screen.getAllByText(EN["validation.required"], { selector: ".dc-field-error" })).toHaveLength(2);
    // And each link moves focus to its field.
    await user.click(links[1]!);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
  });

  it("focuses the first invalid field when it is a select, a group or a phone combo box", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(
      <Form>
        <TextField label="Name" name="name" defaultValue="Ada" />
        <ComboBox label="Country" name="country" items={COUNTRIES} isRequired />
        <TextField label="Email" name="email" isRequired />
        <Button type="submit">Send</Button>
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    const trigger = screen.getByRole("combobox", { name: /Country/ });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    // The empty Email field after it is reported too.
    expect(screen.getAllByText(EN["validation.required"], { selector: ".dc-field-error" })).toHaveLength(2);
  });

  it("gives the phone combo box the library's required message", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(
      <I18nProvider locale="fr-FR">
        <Form>
          <ComboBox label="Pays" name="country" items={COUNTRIES} isRequired />
          <Button type="submit">Envoyer</Button>
        </Form>
      </I18nProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));
    expect(screen.getByText(STRINGS.fr["validation.required"])).toBeInTheDocument();
  });

  it("focuses a required select and a required checkbox group in order", async () => {
    const user = userEvent.setup();
    render(
      <Form>
        <Select label="Country" name="country" items={COUNTRIES} isRequired />
        <CheckboxGroup label="Notify" name="notify" isRequired>
          <Checkbox value="a">A</Checkbox>
        </CheckboxGroup>
        <Checkbox name="terms" isRequired>
          Terms
        </Checkbox>
        <Button type="submit">Send</Button>
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(document.activeElement?.closest(".dc-field")).toBe(
      screen.getByRole("button", { name: /Country/ }).closest(".dc-field"),
    );
    expect(screen.getAllByText(EN["validation.required"]).length).toBeGreaterThanOrEqual(3);
  });

  it("server errors from validationErrors land on their fields", async () => {
    render(
      <Form validationErrors={{ email: "That address is already used", name: ["Too long", "Too odd"] }}>
        <TextField label="Name" name="name" />
        <TextField label="Email" name="email" />
        <TextField label="City" name="city" />
      </Form>,
    );
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription(
      "That address is already used",
    );
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("Too long Too odd");
    expect(screen.getByRole("textbox", { name: "City" })).not.toHaveAttribute("aria-invalid", "true");
  });
});

describe("Form: pending", () => {
  function Pending({
    lock,
    onSubmit,
    onCancel,
    withSelect,
  }: {
    lock?: boolean;
    onSubmit: () => void;
    onCancel?: () => void;
    withSelect?: boolean;
  }) {
    const [pending, setPending] = useState(false);
    return (
      <Form
        isPending={pending}
        lockWhilePending={lock}
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
          setPending(true);
        }}
      >
        <TextField label="Name" name="name" defaultValue="Ada" />
        {withSelect ? <Select label="Country" name="country" items={COUNTRIES} /> : null}
        <Button type="submit">Save</Button>
        <Button type="button" onPress={onCancel}>
          Cancel
        </Button>
      </Form>
    );
  }

  it("submit button is pending and can't be pressed twice", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<Pending onSubmit={onSubmit} />);
    const save = screen.getByRole("button", { name: "Save" });
    await user.click(save);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(save).toHaveAttribute("data-pending");
    expect(save).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Cancel" })).not.toHaveAttribute("data-pending");
    await user.click(save);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "{Enter}");
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("marks the form busy while pending", async () => {
    const user = userEvent.setup();
    const { container } = render(<Pending onSubmit={() => undefined} />);
    const form = container.querySelector("form")!;
    expect(form).not.toHaveAttribute("aria-busy");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(form).toHaveAttribute("aria-busy", "true");
    expect(form).toHaveAttribute("data-pending");
  });

  it("keeps the fields editable while pending by default", async () => {
    const user = userEvent.setup();
    render(<Pending onSubmit={() => undefined} />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    const name = screen.getByRole("textbox", { name: "Name" });
    expect(name).toBeEnabled();
    await user.type(name, "x");
    expect(name).toHaveValue("Adax");
  });

  it("while locked, typing into a TextField changes nothing and focus stays on it", async () => {
    const user = userEvent.setup();
    render(<Pending lock onSubmit={() => undefined} />);
    const name = screen.getByRole("textbox", { name: "Name" });
    await user.click(name);
    await user.keyboard("{Enter}");
    expect(name).toHaveFocus();
    await user.keyboard("x");
    expect(name).toHaveValue("Ada");
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute("aria-readonly", "true");
    expect(name).not.toBeDisabled();
  });

  it("while locked, Cancel is pressable and the submit stays pending", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    render(<Pending lock onSubmit={() => undefined} onCancel={onCancel} />);
    await user.click(screen.getByRole("button", { name: "Save" }));
    const cancel = screen.getByRole("button", { name: "Cancel" });
    expect(cancel).not.toBeDisabled();
    expect(cancel).not.toHaveAttribute("aria-disabled");
    await user.click(cancel);
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("data-pending");
  });

  it("a focused Select, once locked, does not drop focus to the body", async () => {
    const user = userEvent.setup();
    render(<Pending lock onSubmit={() => undefined} withSelect />);
    const select = screen.getByRole("button", { name: /Country/ });
    await user.click(screen.getByRole("textbox", { name: "Name" }));
    await user.tab();
    expect(select).toHaveFocus();
    expect(select).toHaveFocus();
    act(() => (screen.getByRole("button", { name: "Save" }) as HTMLButtonElement).form!.requestSubmit());
    expect(select).toBeDisabled();
    expect(document.body).not.toHaveFocus();
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
  });

  it("a field's own isReadOnly stays on when the lock lifts", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <Form isPending lockWhilePending>
        <TextField label="Id" isReadOnly defaultValue="a1" />
      </Form>,
    );
    rerender(
      <Form isPending={false} lockWhilePending>
        <TextField label="Id" isReadOnly defaultValue="a1" />
      </Form>,
    );
    await user.type(screen.getByRole("textbox", { name: "Id" }), "x");
    expect(screen.getByRole("textbox", { name: "Id" })).toHaveValue("a1");
  });

  it("locks checkboxes, switches and radios as read-only too", async () => {
    const user = userEvent.setup();
    render(
      <Form isPending lockWhilePending>
        <Checkbox>Terms</Checkbox>
        <Switch>Alerts</Switch>
      </Form>,
    );
    await user.click(screen.getByRole("checkbox", { name: "Terms" }));
    expect(screen.getByRole("checkbox", { name: "Terms" })).not.toBeChecked();
    await user.click(screen.getByRole("switch", { name: "Alerts" }));
    expect(screen.getByRole("switch", { name: "Alerts" })).not.toBeChecked();
  });

  it("keeps a field's value across pending", async () => {
    const user = userEvent.setup();
    render(<Pending lock onSubmit={() => undefined} />);
    await user.type(screen.getByRole("textbox", { name: "Name" }), "x");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("Adax");
  });
});

describe("Form: label placement", () => {
  it("is top by default and records the choice", () => {
    const { container, rerender } = render(<Form />);
    expect(container.querySelector("form")).toHaveAttribute("data-label-placement", "top");
    rerender(<Form labelPlacement="side" />);
    expect(container.querySelector("form")).toHaveAttribute("data-label-placement", "side");
  });

  it("puts labels beside fields only at 960px and up", () => {
    const side = FORM_CSS.match(/@media \(min-width: 960px\) \{([\s\S]*?)\n  \}\n/)?.[1] ?? "";
    expect(side).toContain('[data-label-placement="side"]');
    // The side rule appears nowhere outside that query.
    const outside = FORM_CSS.replace(/@media \(min-width: 960px\) \{[\s\S]*?\n  \}\n/, "");
    expect(outside).not.toContain('data-label-placement="side"');
  });

  it("keeps a side label in the first row only, so a field with no description adds no empty rows", () => {
    const side = FORM_CSS.match(/@media \(min-width: 960px\) \{([\s\S]*?)\n  \}\n/)?.[1] ?? "";
    const label = side.match(/\.dc-field > \.dc-field-label\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(label).toMatch(/grid-row:\s*1;/);
    expect(label).not.toMatch(/span/);
  });
});

describe("Form: default messages in each language", () => {
  const languages = ["en", "fr", "es", "pt", "de"] as const;
  const locales = { en: "en-US", fr: "fr-FR", es: "es-ES", pt: "pt-BR", de: "de-DE" };

  it.each(languages)("says what to do about an empty field in %s", async (lang) => {
    const user = userEvent.setup();
    render(
      <I18nProvider locale={locales[lang]}>
        <Form>
          <TextField label="Name" isRequired />
          <Button type="submit">Go</Button>
        </Form>
      </I18nProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByText(STRINGS[lang]["validation.required"])).toBeInTheDocument();
  });

  const details = (flags: Partial<ValidityState>) => ({ ...({} as ValidityState), ...flags });
  const t = (key: keyof typeof EN, values?: Record<string, string | number>) =>
    EN[key].replace(/\{(\w+)\}/g, (_m, name: string) => String(values?.[name]));

  it("maps each validity flag to its message, with the limits", () => {
    const ask = (flags: Partial<ValidityState>, limits = {}, type = "text") =>
      validationMessage(t, { validationDetails: details(flags), validationErrors: ["native"] }, { type, ...limits });
    expect(ask({ valueMissing: true })).toBe(EN["validation.required"]);
    expect(ask({ typeMismatch: true }, {}, "email")).toBe(EN["validation.email"]);
    expect(ask({ tooShort: true }, { minLength: 8 })).toBe("Use at least 8 characters");
    expect(ask({ tooLong: true }, { maxLength: 20 })).toBe("Use no more than 20 characters");
    expect(ask({ patternMismatch: true })).toBe(EN["validation.pattern"]);
    expect(ask({ rangeUnderflow: true }, { min: "3" }, "number")).toBe("Enter a value of 3 or more");
    expect(ask({ rangeOverflow: true }, { max: "9" }, "number")).toBe("Enter a value of 9 or less");
  });

  it("falls back to the validation errors for what it has no sentence for", () => {
    const ask = (flags: Partial<ValidityState>, type = "url") =>
      validationMessage(t, { validationDetails: details(flags), validationErrors: ["Bad one", "Worse"] }, { type });
    expect(ask({ typeMismatch: true })).toBe("Bad one Worse");
    expect(ask({ tooShort: true })).toBe("Bad one Worse");
    expect(ask({ customError: true, valueMissing: true })).toBe("Bad one Worse");
  });

  it("uses the pattern and length messages on a real input", async () => {
    const user = userEvent.setup();
    render(
      <Form>
        <TextField label="Zip" pattern="[0-9]{5}" />
        <Button type="submit">Go</Button>
      </Form>,
    );
    await user.type(screen.getByRole("textbox", { name: "Zip" }), "abc");
    await user.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByText(EN["validation.pattern"])).toBeInTheDocument();
  });
});

describe("Fieldset", () => {
  it("is a group named by its legend, with a description", () => {
    render(
      <Fieldset legend="Billing address" description="Where we send invoices.">
        <TextField label="Street" />
      </Fieldset>,
    );
    const group = screen.getByRole("group", { name: "Billing address" });
    expect(group.tagName).toBe("FIELDSET");
    expect(group.querySelector("legend")).toHaveTextContent("Billing address");
    expect(group).toHaveAccessibleDescription("Where we send invoices.");
  });

  it("passes axe", async () => {
    const { container } = render(
      <Fieldset legend="Address" description="Help">
        <TextField label="Street" />
      </Fieldset>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("FormActions", () => {
  it("aligns to the start by default and to the end on request", () => {
    const { container, rerender } = render(
      <FormActions>
        <Button>Save</Button>
      </FormActions>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-align", "start");
    rerender(
      <FormActions align="end">
        <Button>Save</Button>
      </FormActions>,
    );
    expect(container.firstElementChild).toHaveAttribute("data-align", "end");
  });

  it("stacks full width at 600px and below", () => {
    const narrow = FORM_CSS.match(/@media \(max-width: 600px\) \{([\s\S]*?)\n  \}\n/)?.[1] ?? "";
    expect(narrow).toContain(".dc-form-actions");
    expect(narrow).toMatch(/flex-direction:\s*column/);
  });

  // The form is a grid, which would stretch a lone button across it.
  it("keeps a button put straight in a form at its own width, as FormActions does", () => {
    expect(FORM_CSS).toMatch(/\.dc-form > \.dc-button\s*\{[^}]*justify-self:\s*start/);
  });
});

describe("FormMessage", () => {
  it("is an assertive alert for danger", () => {
    render(<FormMessage tone="danger" title="Could not save" />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-tone", "danger");
    expect(alert).toHaveAttribute("aria-live", "assertive");
    expect(alert).toHaveTextContent("Could not save");
  });

  it("is a polite status for success", () => {
    render(<FormMessage tone="success" title="Saved" />);
    const status = screen.getByRole("status");
    expect(status).toHaveAttribute("data-tone", "success");
    expect(status).toHaveAttribute("aria-live", "polite");
  });

  it("links each error to its field and moves focus there", async () => {
    const user = userEvent.setup();
    render(
      <>
        <FormMessage
          tone="danger"
          title="Fix these"
          errors={[
            { fieldId: "email", message: "Enter an email address" },
            { fieldId: "plan", message: "Choose a plan" },
          ]}
        />
        <TextField label="Email" id="email" />
        <CheckboxGroup label="Plan" id="plan">
          <Checkbox value="a">A</Checkbox>
        </CheckboxGroup>
      </>,
    );
    await user.click(screen.getByRole("link", { name: "Enter an email address" }));
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
    await user.click(screen.getByRole("link", { name: "Choose a plan" }));
    expect(screen.getByRole("checkbox", { name: "A" })).toHaveFocus();
  });

  it("moves focus to the phone combo box's trigger", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(
      <>
        <FormMessage tone="danger" title="Fix" errors={[{ fieldId: "country", message: "Choose a country" }]} />
        <ComboBox label="Country" id="country" items={COUNTRIES} />
      </>,
    );
    await user.click(screen.getByRole("link", { name: "Choose a country" }));
    await waitFor(() => expect(screen.getByRole("combobox", { name: /Country/ })).toHaveFocus());
  });

  it("passes axe in both tones", async () => {
    const { container } = render(
      <>
        <FormMessage tone="danger" title="Fix" errors={[{ fieldId: "x", message: "Bad" }]} />
        <FormMessage tone="success" title="Saved" />
        <TextField label="X" id="x" />
      </>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("CodeField", () => {
  it("is a numeric one-time-code input", () => {
    render(<CodeField name="code" label="Code" />);
    const input = screen.getByRole("textbox", { name: "Code" });
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("name", "code");
    expect(input).toBeRequired();
  });

  it("keeps only digits and takes a pasted code whole", async () => {
    const user = userEvent.setup();
    render(<CodeField name="code" label="Code" />);
    const input = screen.getByRole("textbox", { name: "Code" });
    await user.click(input);
    await user.paste("123 456");
    expect(input).toHaveValue("123456");
    await user.clear(input);
    await user.type(input, "12a3");
    expect(input).toHaveValue("123");
  });

  it("shows no character count", () => {
    const { container } = render(<CodeField name="code" label="Code" />);
    expect(container.querySelector(".dc-character-count")).toBeNull();
  });

  it("sends the form once all six digits are in, when autoSubmit is on", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <CodeField name="code" label="Code" autoSubmit />
        <button type="submit">Verify</button>
      </form>,
    );
    const input = screen.getByRole("textbox", { name: "Code" }) as HTMLInputElement;
    await user.type(input, "12345");
    expect(onSubmit).not.toHaveBeenCalled();
    await user.type(input, "6");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(new FormData(input.form!).get("code")).toBe("123456");
  });

  it("sends a pasted code, and does nothing without autoSubmit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    const { rerender } = render(
      <form onSubmit={onSubmit}>
        <CodeField name="code" label="Code" autoSubmit />
      </form>,
    );
    await user.click(screen.getByRole("textbox", { name: "Code" }));
    await user.paste("123 456");
    expect(onSubmit).toHaveBeenCalledTimes(1);
    onSubmit.mockClear();
    rerender(
      <form onSubmit={onSubmit}>
        <CodeField name="code" label="Code" />
      </form>,
    );
    await user.clear(screen.getByRole("textbox", { name: "Code" }));
    await user.paste("654321");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows the error it is given, and the default when the code is short", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<CodeField name="code" label="Code" errorMessage="That code was wrong" />);
    expect(screen.getByText("That code was wrong")).toBeInTheDocument();
    rerender(
      <Form>
        <CodeField name="code" label="Code" />
        <Button type="submit">Verify</Button>
      </Form>,
    );
    await user.click(screen.getByRole("button", { name: "Verify" }));
    expect(screen.getByText(EN["validation.required"])).toBeInTheDocument();
  });

  it("focuses itself on request, and passes axe", async () => {
    const { container } = render(<CodeField name="code" label="Code" autoFocus errorMessage="Wrong" />);
    expect(screen.getByRole("textbox", { name: "Code" })).toHaveFocus();
    await expectNoAxeViolations(container);
  });
});

describe("Form: accessibility", () => {
  it("passes axe with fields, a fieldset, a message and actions", async () => {
    await act(async () => undefined);
    const { container } = render(
      <Form labelPlacement="side" isPending lockWhilePending>
        <FormMessage tone="danger" title="Fix these" errors={[{ fieldId: "n", message: "Name needed" }]} />
        <Fieldset legend="Profile" description="Public.">
          <TextField label="Name" id="n" isRequired necessity="required" />
          <Select label="Country" items={COUNTRIES} />
        </Fieldset>
        <FormActions align="end">
          <Button type="submit">Save</Button>
        </FormActions>
      </Form>,
    );
    await expectNoAxeViolations(container);
  });
});
