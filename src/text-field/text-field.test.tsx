import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { theme as analyticstrend } from "../../themes/analyticstrend.ts";
import { theme as joy } from "../../themes/joy.ts";
import { theme as tailwind } from "../../themes/tailwind.ts";
import { Form } from "../form/index.ts";
import { NumberField } from "./number-field.tsx";
import { SearchField } from "./search-field.tsx";
import { TextField } from "./text-field.tsx";

const FIELD_CSS = readFileSync(join(import.meta.dirname, "text-field.css"), "utf8");

/** The declarations of the rule whose selector is exactly `selector`. */
function declarations(source: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = source.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  if (body === undefined) throw new Error(`no rule for ${selector}`);
  return Object.fromEntries(
    body
      .split(";")
      .map((line) => line.split(/:(.*)/s).map((part) => part.trim()))
      .filter(([name]) => name),
  );
}

const group = (container: HTMLElement) => container.querySelector(".dc-field-group") as HTMLElement;

type Props = Record<string, unknown>;

// The same states apply to all three fields, so run them over each.
const FIELDS = [
  ["TextField", (props: Props) => <TextField label="Name" {...props} />, "textbox", "kept"],
  ["SearchField", (props: Props) => <SearchField label="Name" {...props} />, "searchbox", "kept"],
  ["NumberField", (props: Props) => <NumberField label="Name" {...props} />, "textbox", 5],
] as const;

describe.each(FIELDS)("%s shared behaviour", (_name, build, role, sample) => {
  it("labels the input and shows the description", () => {
    render(build({ description: "Shown on invoices" }));
    expect(screen.getByRole(role, { name: "Name" })).toHaveAccessibleDescription("Shown on invoices");
  });

  it("lets key presses reach the surroundings, so Escape can close a dialog around it", async () => {
    const seen: string[] = [];
    render(<div onKeyDown={(event) => seen.push(event.key)}>{build({})}</div>);
    const user = userEvent.setup();
    await user.click(screen.getByRole(role, { name: "Name" }));
    await user.keyboard("{Escape}");
    expect(seen).toContain("Escape");
  });

  it("still calls the caller's own onKeyDown", async () => {
    const onKeyDown = vi.fn();
    render(build({ onKeyDown }));
    const user = userEvent.setup();
    await user.click(screen.getByRole(role, { name: "Name" }));
    await user.keyboard("a");
    expect(onKeyDown).toHaveBeenCalled();
  });

  it("says whether the field is required or optional", () => {
    render(build({ necessity: "optional" }));
    expect(screen.getByText("Optional")).toBeInTheDocument();
  });

  it("takes its necessity words from the locale", () => {
    render(<I18nProvider locale="de-DE">{build({ necessity: "required" })}</I18nProvider>);
    expect(screen.getByText("Erforderlich")).toBeInTheDocument();
  });

  it("draws a prefix and a suffix", () => {
    render(build({ prefix: <span>PRE</span>, suffix: <span>SUF</span> }));
    expect(screen.getByText("PRE")).toBeInTheDocument();
    expect(screen.getByText("SUF")).toBeInTheDocument();
  });

  it("shows the error and links it with aria-describedby when invalid", () => {
    render(build({ isInvalid: true, errorMessage: "That is taken" }));
    const input = screen.getByRole(role, { name: "Name" });
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("That is taken");
  });

  it("shows no error while valid", () => {
    render(build({ errorMessage: "That is taken" }));
    expect(screen.queryByText("That is taken")).toBeNull();
  });

  it("is focusable, marked read-only and not editable when read-only", async () => {
    const user = userEvent.setup();
    render(build({ isReadOnly: true, defaultValue: sample }));
    const input = screen.getByRole(role, { name: "Name" }) as HTMLInputElement;
    await user.tab();
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute("readonly");
    expect(input).toHaveAttribute("aria-readonly", "true");
    await user.keyboard("zzz");
    expect(input.value).toBe(String(sample));
  });

  it("is not focusable when disabled", async () => {
    const user = userEvent.setup();
    render(build({ isDisabled: true }));
    const input = screen.getByRole(role, { name: "Name" });
    expect(input).toBeDisabled();
    await user.tab();
    expect(input).not.toHaveFocus();
  });

  it("passes inputMode and autoComplete to the input", () => {
    render(build({ inputMode: "numeric", autoComplete: "postal-code" }));
    const input = screen.getByRole(role, { name: "Name" });
    expect(input).toHaveAttribute("inputmode", "numeric");
    expect(input).toHaveAttribute("autocomplete", "postal-code");
  });

  it("passes a placeholder", () => {
    render(build({ placeholder: "Your name" }));
    expect(screen.getByPlaceholderText("Your name")).toBeInTheDocument();
  });

  describe("isPending", () => {
    it("sets aria-busy on the group and shows the spinner instead of the suffix", () => {
      const { container } = render(build({ isPending: true, suffix: <span>SUF</span> }));
      expect(group(container)).toHaveAttribute("aria-busy", "true");
      expect(screen.getByRole("progressbar", { name: "Loading" })).toBeInTheDocument();
      expect(screen.queryByText("SUF")).toBeNull();
    });

    it("is not busy otherwise", () => {
      const { container } = render(build({ suffix: <span>SUF</span> }));
      expect(group(container)).not.toHaveAttribute("aria-busy");
      expect(screen.queryByRole("progressbar")).toBeNull();
      expect(screen.getByText("SUF")).toBeInTheDocument();
    });

    it("takes the spinner's words from the locale", () => {
      render(<I18nProvider locale="fr-CA">{build({ isPending: true })}</I18nProvider>);
      expect(screen.getByRole("progressbar", { name: "Chargement" })).toBeInTheDocument();
    });
  });

  describe("showValid", () => {
    it("does not show on first render, even with a valid value", () => {
      const { container } = render(build({ showValid: true, defaultValue: sample }));
      expect(group(container)).not.toHaveAttribute("data-valid");
      expect(container.querySelector(".dc-field-valid")).toBeNull();
    });

    it("shows the check once a valid value has been committed", async () => {
      const user = userEvent.setup();
      const { container } = render(build({ showValid: true }));
      await user.type(screen.getByRole(role, { name: "Name" }), "7");
      expect(group(container)).not.toHaveAttribute("data-valid");
      await user.tab();
      expect(group(container)).toHaveAttribute("data-valid");
      expect(container.querySelector(".dc-field-valid")).not.toBeNull();
    });

    it("never shows for an empty field that was only visited", async () => {
      const user = userEvent.setup();
      const { container } = render(build({ showValid: true }));
      await user.click(screen.getByRole(role, { name: "Name" }));
      await user.tab();
      expect(group(container)).not.toHaveAttribute("data-valid");
    });

    it("does not show when the field is invalid", async () => {
      const user = userEvent.setup();
      const { container } = render(build({ showValid: true, isInvalid: true, errorMessage: "No" }));
      await user.type(screen.getByRole(role, { name: "Name" }), "7");
      await user.tab();
      expect(group(container)).not.toHaveAttribute("data-valid");
    });

    it("does not show unless asked", async () => {
      const user = userEvent.setup();
      const { container } = render(build({}));
      await user.type(screen.getByRole(role, { name: "Name" }), "7");
      await user.tab();
      expect(group(container)).not.toHaveAttribute("data-valid");
    });
  });

  it("passes axe", async () => {
    const { container } = render(
      build({ description: "Help", necessity: "required", prefix: <span>P</span>, showValid: true }),
    );
    await expectNoAxeViolations(container);
  });

  it("passes axe when invalid and when pending", async () => {
    const { container } = render(
      <div>
        {build({ isInvalid: true, errorMessage: "Wrong" })}
        {build({ isPending: true, label: "Other" })}
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("TextField", () => {
  it("renders a single-line input by default", () => {
    render(<TextField label="Name" />);
    expect(screen.getByRole("textbox").tagName).toBe("INPUT");
  });

  it("renders a textarea when multiline", () => {
    render(<TextField label="Notes" multiline />);
    expect(screen.getByRole("textbox", { name: "Notes" }).tagName).toBe("TEXTAREA");
  });

  it("validates natively: a bad address is not marked valid, a good one is", async () => {
    const user = userEvent.setup();
    const { container } = render(<TextField label="Email" type="email" showValid />);
    const input = screen.getByRole("textbox", { name: "Email" });
    await user.type(input, "nope");
    await user.tab();
    expect(group(container)).not.toHaveAttribute("data-valid");
    await user.click(input);
    await user.type(input, "@example.com");
    await user.tab();
    expect(group(container)).toHaveAttribute("data-valid");
  });

  it("shows the count while there is a limit, and updates it as the value changes", async () => {
    const user = userEvent.setup();
    render(<TextField label="Bio" maxLength={20} />);
    expect(screen.getByText("0 of 20 characters")).toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "hello");
    expect(screen.getByText("5 of 20 characters")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveAttribute("maxlength", "20");
  });

  it("counts a controlled value", () => {
    render(<TextField label="Bio" maxLength={20} value="abc" onChange={() => {}} />);
    expect(screen.getByText("3 of 20 characters")).toBeInTheDocument();
  });

  it("shows no count without a limit", () => {
    render(<TextField label="Bio" />);
    expect(screen.queryByText(/characters/)).toBeNull();
  });

  it("calls onChange with the text", async () => {
    const onChange = vi.fn();
    render(<TextField label="Name" onChange={onChange} />);
    await userEvent.setup().type(screen.getByRole("textbox"), "ab");
    expect(onChange).toHaveBeenLastCalledWith("ab");
  });

  it("passes axe as a textarea with a count", async () => {
    const { container } = render(<TextField label="Notes" multiline maxLength={50} />);
    await expectNoAxeViolations(container);
  });

  it("grows with its content up to eight lines", () => {
    const rule = declarations(FIELD_CSS, ".dc-field-input[data-multiline]");
    expect(rule["field-sizing"]).toBe("content");
    expect(rule["max-block-size"]).toMatch(/^calc\(8 \*/);
  });
});

describe("keys in text fields", () => {
  it("SearchField: Escape clears a filled field without reaching the parent, and the next one does", async () => {
    const user = userEvent.setup();
    const seen: string[] = [];
    render(
      <div onKeyDown={(event) => seen.push(event.key)}>
        <SearchField label="Find" />
      </div>,
    );
    const input = screen.getByRole("searchbox", { name: "Find" });
    await user.type(input, "abc");
    seen.length = 0;
    await user.keyboard("{Escape}");
    expect(input).toHaveValue("");
    expect(seen).not.toContain("Escape");
    await user.keyboard("{Escape}");
    expect(seen).toContain("Escape");
  });

  it("TextField: Enter on an invalid field shows its message", async () => {
    const user = userEvent.setup();
    render(
      <Form>
        <TextField label="Email" type="email" />
        <button type="submit">Send</button>
      </Form>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    await user.type(input, "ab");
    expect(screen.queryByText("Enter an email address like name@example.com")).toBeNull();
    await user.keyboard("{Enter}");
    expect(await screen.findByText("Enter an email address like name@example.com")).toBeInTheDocument();
  });

  it("TextField: Enter on a valid field marks it valid", async () => {
    const user = userEvent.setup();
    const { container } = render(<TextField label="Email" type="email" showValid />);
    await user.type(screen.getByRole("textbox", { name: "Email" }), "ab@example.com");
    expect(group(container)).not.toHaveAttribute("data-valid");
    await user.keyboard("{Enter}");
    await waitFor(() => expect(group(container)).toHaveAttribute("data-valid"));
  });

  it("a caller's onKeyDown still lets keys reach the surroundings, unless it stops them", async () => {
    const user = userEvent.setup();
    const seen: string[] = [];
    const handled: string[] = [];
    render(
      <div onKeyDown={(event) => seen.push(event.key)}>
        <TextField label="Name" onKeyDown={(event) => handled.push(event.key)} />
        <TextField
          label="Quiet"
          onKeyDown={(event) => {
            if (event.key === "Escape") event.stopPropagation();
          }}
        />
      </div>,
    );
    await user.click(screen.getByRole("textbox", { name: "Name" }));
    await user.keyboard("{Escape}");
    expect(handled).toContain("Escape");
    expect(seen).toContain("Escape");
    seen.length = 0;
    await user.click(screen.getByRole("textbox", { name: "Quiet" }));
    await user.keyboard("{Escape}a");
    expect(seen).not.toContain("Escape");
    expect(seen).toContain("a");
  });
});

describe("SearchField", () => {
  it("shows a clear button only once there is text, and clears it", async () => {
    const user = userEvent.setup();
    const onClear = vi.fn();
    render(<SearchField label="Find" onClear={onClear} />);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    const input = screen.getByRole("searchbox", { name: "Find" });
    await user.type(input, "abc");
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    expect(onClear).toHaveBeenCalled();
  });

  it("hides the clear button a browser draws, so only its own shows", () => {
    expect(declarations(FIELD_CSS, ".dc-field-input::-webkit-search-cancel-button")).toEqual({ display: "none" });
  });

  it("clears with Escape", async () => {
    const user = userEvent.setup();
    render(<SearchField label="Find" defaultValue="abc" />);
    await user.type(screen.getByRole("searchbox"), "{Escape}");
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });

  it("submits with Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<SearchField label="Find" onSubmit={onSubmit} />);
    await user.type(screen.getByRole("searchbox"), "abc{Enter}");
    expect(onSubmit).toHaveBeenCalledWith("abc");
  });

  it("names the clear button in the active language", () => {
    render(
      <I18nProvider locale="fr-CA">
        <SearchField label="Chercher" defaultValue="a" />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Effacer" })).toBeInTheDocument();
  });

  it("lets a prop replace the clear button's name", () => {
    render(<SearchField label="Find" defaultValue="a" clearLabel="Reset search" />);
    expect(screen.getByRole("button", { name: "Reset search" })).toBeInTheDocument();
  });

  it("draws a magnifier before the text", () => {
    const { container } = render(<SearchField label="Find" />);
    expect(container.querySelector(".dc-field-adornment svg")).not.toBeNull();
  });

  it("counts characters up to a limit", () => {
    render(<SearchField label="Find" maxLength={10} defaultValue="abc" />);
    expect(screen.getByText("3 of 10 characters")).toBeInTheDocument();
  });

  it("passes axe with text in it", async () => {
    const { container } = render(<SearchField label="Find" defaultValue="abc" />);
    await expectNoAxeViolations(container);
  });
});

describe("NumberField", () => {
  it("steps with the arrow keys and the buttons", async () => {
    const user = userEvent.setup();
    render(<NumberField label="Seats" defaultValue={2} />);
    const input = screen.getByRole("textbox", { name: "Seats" });
    await user.click(input);
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveValue("3");
    await user.click(screen.getByRole("button", { name: /increase/i }));
    expect(input).toHaveValue("4");
    await user.click(screen.getByRole("button", { name: /decrease/i }));
    expect(input).toHaveValue("3");
  });

  it("respects the minimum and maximum", async () => {
    const user = userEvent.setup();
    render(<NumberField label="Seats" defaultValue={1} minValue={1} maxValue={2} />);
    expect(screen.getByRole("button", { name: /decrease/i })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /increase/i }));
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });

  it("passes formatOptions through", () => {
    render(
      <NumberField
        label="Price"
        defaultValue={12.5}
        formatOptions={{ style: "currency", currency: "USD" }}
      />,
    );
    expect(screen.getByRole("textbox")).toHaveValue("$12.50");
  });

  it("formats in the active locale", () => {
    render(
      <I18nProvider locale="de-DE">
        <NumberField
          label="Preis"
          defaultValue={1234.5}
          formatOptions={{ style: "currency", currency: "EUR" }}
        />
      </I18nProvider>,
    );
    expect((screen.getByRole("textbox") as HTMLInputElement).value).toMatch(/1\.234,50\s€/);
  });

  it("disables the steppers with the field", () => {
    render(<NumberField label="Seats" defaultValue={2} isDisabled />);
    expect(screen.getByRole("button", { name: /increase/i })).toBeDisabled();
  });

  it("calls onChange with the number", async () => {
    const onChange = vi.fn();
    render(<NumberField label="Seats" onChange={onChange} />);
    const input = screen.getByRole("textbox");
    await userEvent.setup().type(input, "12");
    await act(async () => input.blur());
    expect(onChange).toHaveBeenLastCalledWith(12);
  });

  it("makes the steppers at least the touch target on coarse pointers", () => {
    const media = FIELD_CSS.match(/@media \(pointer: coarse\) \{([\s\S]*)\n  \}\n/)?.[1] ?? "";
    const rule = declarations(media, ".dc-field-stepper");
    expect(rule["min-inline-size"]).toBe("var(--dc-touch-target)");
    expect(rule["min-block-size"]).toBe("var(--dc-touch-target)");
  });
});

describe("input text size", () => {
  it("reads the md text token and its line height", () => {
    const rule = declarations(FIELD_CSS, ".dc-field-input");
    expect(rule["font-size"]).toBe("var(--dc-text-md)");
    expect(rule["line-height"]).toBe("var(--dc-text-md-line-height)");
  });

  it.each([
    ["analyticstrend", analyticstrend],
    ["joy", joy],
    ["tailwind", tailwind],
  ])("%s resolves the md text token to at least 16px", (_name, theme) => {
    expect(Number.parseFloat(theme.other["text-md"])).toBeGreaterThanOrEqual(16);
  });
});
