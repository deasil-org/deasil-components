import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PasswordReset, SignIn, SignUp } from "./auth.tsx";
import { FieldStates } from "./field-states.tsx";
import { LiveFilters } from "./filters.tsx";
import { LongForm, MultiStep } from "./long-forms.tsx";
import { FormInOverlay, TypeTheName } from "./overlays.tsx";
import { InlineEdit, SettingsEdit } from "./settings.tsx";

// Sheets, focus moves and saved messages arrive after an effect or a timer, so
// every wait that follows one is patient; a busy full run can be slow.
const patient = { timeout: 5000 };
// How long the pretend server takes. Long enough to see the pending state.
const DELAY = 40;

afterEach(() => vi.unstubAllGlobals());

/** Moves focus to `target` the way a keyboard does: Tab, until it gets there. */
async function tabTo(user: UserEvent, target: HTMLElement) {
  for (let step = 0; step < 60 && document.activeElement !== target; step += 1) await user.tab();
  expect(target).toHaveFocus();
}

/** Tabs to a field by its label and types into it. */
async function fill(user: UserEvent, label: string, text: string) {
  await tabTo(user, screen.getByLabelText(label));
  await user.keyboard(text);
}

/** Tabs to a button by its name and presses Enter. */
async function press(user: UserEvent, name: string | RegExp) {
  await tabTo(user, screen.getByRole("button", { name }));
  await user.keyboard("{Enter}");
}

describe("sign in", () => {
  it("sign in: an empty submit says what to do on each field and focuses the first", async () => {
    const user = userEvent.setup();
    render(<SignIn delay={DELAY} />);
    await press(user, "Sign in");
    expect(await screen.findAllByText("Fill in this field")).toHaveLength(2);
    await waitFor(() => expect(screen.getByLabelText("Email")).toHaveFocus(), patient);
    expect(screen.getByLabelText("Email")).toBeInvalid();
  });

  it("sign in: the show and hide button reveals the password and says what it will do next", async () => {
    const user = userEvent.setup();
    render(<SignIn delay={DELAY} />);
    await fill(user, "Password", "hunter22");
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    await press(user, "Show password");
    expect(password).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(password).toHaveAttribute("type", "password");
    expect(password).toHaveValue("hunter22");
  });

  it("sign in: while pending the form is locked, a second submit is ignored, and success is announced", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn();
    const { container } = render(<SignIn delay={400} onSend={onSend} />);
    await fill(user, "Email", "avery@example.com");
    await fill(user, "Password", "correct-horse");
    await user.keyboard("{Enter}");
    const form = container.querySelector("form")!;
    await waitFor(() => expect(form).toHaveAttribute("aria-busy", "true"));
    expect(screen.getByLabelText("Email")).toHaveAttribute("readonly");
    // A second Enter while the first is still out is dropped.
    await user.keyboard("{Enter}");
    expect(onSend).toHaveBeenCalledTimes(1);
    const signedIn = await screen.findByText("Signed in", undefined, patient);
    expect(signedIn.closest("[role=status]")).not.toBeNull();
    expect(screen.getAllByText("Signed in")).toHaveLength(1);
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSend).toHaveBeenCalledWith(expect.objectContaining({ email: "avery@example.com" }));
    expect(form).not.toHaveAttribute("aria-busy");
  });

  it("sign in: a server error lands on the password field and is announced as an alert", async () => {
    const user = userEvent.setup();
    render(<SignIn delay={DELAY} />);
    await fill(user, "Email", "avery@example.com");
    await fill(user, "Password", "wrong-password");
    await user.keyboard("{Enter}");
    expect(await screen.findByRole("alert", undefined, patient)).toHaveTextContent("Could not sign in");
    const password = screen.getByLabelText("Password");
    expect(password).toBeInvalid();
    expect(password).toHaveAccessibleDescription(/do not match/);
  });
});

describe("sign up", () => {
  it("sign up: the strength hint follows the password as it is typed", async () => {
    const user = userEvent.setup();
    render(<SignUp delay={DELAY} />);
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
    await fill(user, "Password", "abc");
    expect(screen.getByText("Strength: Weak")).toBeInTheDocument();
    await user.keyboard("defgh1");
    expect(screen.getByText("Strength: Fair")).toBeInTheDocument();
    await user.keyboard("XYZ!!!");
    expect(screen.getByText("Strength: Strong")).toBeInTheDocument();
  });

  it("sign up: a failed submit lists every error as a link that moves focus to its field", async () => {
    const user = userEvent.setup();
    render(<SignUp delay={DELAY} />);
    await press(user, "Create account");
    const summary = await screen.findByRole("alert", undefined, patient);
    const links = await within(summary).findAllByRole("link");
    // Name, email, password and the terms are all missing.
    expect(links.length).toBe(4);
    await waitFor(() => expect(screen.getByLabelText("Name")).toHaveFocus(), patient);
    // The links follow the form: name, email, password, terms.
    await user.click(links[1]!);
    expect(screen.getByLabelText("Email")).toHaveFocus();
  });

  it("sign up: a complete form is sent and the result is announced", async () => {
    const user = userEvent.setup();
    render(<SignUp delay={DELAY} />);
    await fill(user, "Name", "Avery");
    await fill(user, "Email", "avery@example.com");
    await fill(user, "Password", "long-enough-1");
    await tabTo(user, screen.getByRole("checkbox", { name: "I accept the terms" }));
    await user.keyboard(" ");
    await press(user, "Create account");
    const message = await screen.findByText("Account created for Avery", undefined, patient);
    expect(message.closest("[role=status]")).not.toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("password reset", () => {
  it("password reset: asks for an email, then a new password that must be repeated exactly", async () => {
    const user = userEvent.setup();
    render(<PasswordReset delay={DELAY} />);
    await fill(user, "Email", "avery@example.com");
    await user.keyboard("{Enter}");
    expect(await screen.findByText("We sent a link to that address", undefined, patient)).toBeInTheDocument();
    await press(user, "I have the link");
    expect(await screen.findByRole("heading", { name: "Choose a new password" })).toBeInTheDocument();
    await fill(user, "New password", "long-enough-1");
    await fill(user, "Repeat the new password", "long-enough-2");
    await press(user, "Change password");
    expect(await screen.findByText("Enter the same password as above")).toBeInTheDocument();
    expect(screen.getByLabelText("Repeat the new password")).toHaveFocus();
    await user.keyboard("{Backspace}1");
    await user.keyboard("{Enter}");
    expect(await screen.findByText("You can now sign in with the new password", undefined, patient)).toBeInTheDocument();
  });
});

describe("password reset focus", () => {
  it("password reset: focus moves to the new stage's heading each time a form goes away", async () => {
    const user = userEvent.setup();
    render(<PasswordReset delay={DELAY} />);
    await fill(user, "Email", "avery@example.com");
    await user.keyboard("{Enter}");
    const sent = await screen.findByRole("heading", { name: "Check your email" }, patient);
    await waitFor(() => expect(sent).toHaveFocus(), patient);
    await press(user, "I have the link");
    const choose = await screen.findByRole("heading", { name: "Choose a new password" });
    await waitFor(() => expect(choose).toHaveFocus(), patient);
    await fill(user, "New password", "long-enough-1");
    await fill(user, "Repeat the new password", "long-enough-1");
    await user.keyboard("{Enter}");
    const done = await screen.findByRole("heading", { name: "Password changed" }, patient);
    await waitFor(() => expect(done).toHaveFocus(), patient);
  });
});

describe("settings", () => {
  it("settings: Save is disabled until a value changes, and Cancel restores it", async () => {
    const user = userEvent.setup();
    render(<SettingsEdit delay={DELAY} />);
    const save = screen.getByRole("button", { name: "Save changes" });
    const cancel = screen.getByRole("button", { name: "Cancel" });
    const name = screen.getByLabelText("Display name");
    expect(name).toHaveValue("Avery Stone");
    expect(save).toBeDisabled();
    expect(cancel).toBeDisabled();
    await tabTo(user, name);
    await user.keyboard("{End}!");
    expect(name).toHaveValue("Avery Stone!");
    expect(save).toBeEnabled();
    // Putting the old value back is no change.
    await user.keyboard("{Backspace}");
    expect(save).toBeDisabled();
    await user.keyboard("{Backspace}");
    expect(save).toBeEnabled();
    await tabTo(user, cancel);
    await user.keyboard("{Enter}");
    expect(name).toHaveValue("Avery Stone");
    expect(save).toBeDisabled();
    await waitFor(() => expect(name).toHaveFocus(), patient);
  });

  it("settings: a saved change is announced, and the new values become the ones Cancel restores", async () => {
    const user = userEvent.setup();
    render(<SettingsEdit delay={DELAY} />);
    await tabTo(user, screen.getByRole("switch", { name: "Email me a weekly summary" }));
    await user.keyboard(" ");
    expect(screen.getByRole("switch", { name: "Email me a weekly summary" })).not.toBeChecked();
    await press(user, "Save changes");
    const message = await screen.findByText("Your settings were saved", undefined, patient);
    expect(message.closest("[role=status]")).not.toBeNull();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeDisabled();
    expect(screen.getByRole("switch", { name: "Email me a weekly summary" })).not.toBeChecked();
    // Editing again clears the confirmation.
    await tabTo(user, screen.getByLabelText("About you"));
    await user.keyboard("x");
    expect(screen.queryByText("Your settings were saved")).toBeNull();
  });

  it("settings: a second Enter while a save is out does not save twice", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const { container } = render(<SettingsEdit delay={400} onSave={onSave} />);
    await fill(user, "Display name", "!");
    await user.keyboard("{Enter}");
    await waitFor(() => expect(container.querySelector("form")).toHaveAttribute("aria-busy", "true"));
    await user.keyboard("{Enter}");
    await screen.findByText("Your settings were saved", undefined, patient);
    expect(onSave).toHaveBeenCalledTimes(1);
  });

  it("settings: an empty required name is not saved and focus goes to it", async () => {
    const user = userEvent.setup();
    render(<SettingsEdit delay={DELAY} />);
    const name = screen.getByLabelText("Display name");
    await tabTo(user, name);
    await user.keyboard("{Control>}a{/Control}{Backspace}");
    await press(user, "Save changes");
    await waitFor(() => expect(name).toBeInvalid(), patient);
    expect(await screen.findByText("Fill in this field")).toBeInTheDocument();
    await waitFor(() => expect(name).toHaveFocus(), patient);
    expect(screen.queryByText("Your settings were saved")).toBeNull();
  });
});

describe("inline edit", () => {
  it("inline edit: Escape cancels, keeps the old value and returns focus to Edit", async () => {
    const user = userEvent.setup();
    render(<InlineEdit delay={DELAY} />);
    await press(user, "Edit report name");
    const field = await screen.findByLabelText("Report name");
    await waitFor(() => expect(field).toHaveFocus(), patient);
    await user.keyboard("{End} draft");
    expect(field).toHaveValue("Quarterly report draft");
    await user.keyboard("{Escape}");
    expect(screen.queryByLabelText("Report name")).toBeNull();
    expect(screen.getByText("Quarterly report")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "Edit report name" })).toHaveFocus(), patient);
    expect(screen.queryByText("Report name saved")).toBeNull();
  });

  it("inline edit: Enter saves, announces it, and shows the new value with focus back on Edit", async () => {
    const user = userEvent.setup();
    render(<InlineEdit delay={DELAY} />);
    await press(user, "Edit report name");
    await screen.findByLabelText("Report name");
    await user.keyboard("{End} v2{Enter}");
    const message = await screen.findByText("Report name saved", undefined, patient);
    expect(message.closest("[role=status]")).not.toBeNull();
    expect(screen.getByText("Quarterly report v2")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "Edit report name" })).toHaveFocus(), patient);
  });

  it("inline edit: the Cancel button puts the value back too", async () => {
    const user = userEvent.setup();
    render(<InlineEdit delay={DELAY} />);
    await press(user, "Edit report name");
    await screen.findByLabelText("Report name");
    await user.keyboard("{End}!");
    await press(user, "Cancel");
    expect(screen.getByText("Quarterly report")).toBeInTheDocument();
  });
});

describe("long form", () => {
  it("long form: every Fieldset is a named group, and a failed submit lists the errors across them", async () => {
    const user = userEvent.setup();
    render(<LongForm delay={DELAY} />);
    for (const name of ["About the business", "Address", "Contact", "Updates"]) {
      expect(screen.getByRole("group", { name })).toBeInTheDocument();
    }
    await press(user, "Send");
    const summary = await screen.findByRole("alert", undefined, patient);
    const links = await within(summary).findAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Fill in this field",
      "Fill in this field",
    ]);
    await waitFor(() => expect(screen.getByLabelText("Business name")).toHaveFocus(), patient);
  });

  it("long form: pasted text over the soft limit is kept, counted and reported, not cut", async () => {
    const user = userEvent.setup();
    render(<LongForm delay={DELAY} />);
    const description = screen.getByLabelText("Description");
    await tabTo(user, description);
    await user.paste("a".repeat(300));
    expect(description).toHaveValue("a".repeat(300));
    expect(screen.getByText("300 of 280 characters")).toBeInTheDocument();
    await user.tab();
    expect(await screen.findByText("Use no more than 280 characters")).toBeInTheDocument();
    expect(description).toBeInvalid();
    await user.click(screen.getByLabelText("Description"));
    await user.keyboard("{Control>}a{/Control}ok");
    await user.tab();
    await waitFor(() => expect(description).toBeValid(), patient);
  });

  it("long form: a short code keeps the browser's own limit", async () => {
    const user = userEvent.setup();
    render(<LongForm delay={DELAY} />);
    await fill(user, "Postal code", "0123456789ABC");
    expect(screen.getByLabelText("Postal code")).toHaveValue("0123456789");
  });

  it("long form: a complete form is sent and announced", async () => {
    const user = userEvent.setup();
    render(<LongForm delay={DELAY} />);
    await fill(user, "Business name", "Stone and Sons");
    await fill(user, "Email", "avery@example.com");
    await press(user, "Send");
    const message = await screen.findByText("The form was sent", undefined, patient);
    expect(message.closest("[role=status]")).not.toBeNull();
  });
});

describe("multi-step form", () => {
  it("multi-step: values are kept between Back and Next, and a step is checked before Next", async () => {
    const user = userEvent.setup();
    render(<MultiStep delay={DELAY} />);
    expect(screen.getByRole("progressbar", { name: "Step 1 of 3" })).toBeInTheDocument();
    // The first step cannot be left empty.
    await press(user, "Next");
    expect(await screen.findAllByText("Fill in this field")).not.toHaveLength(0);
    expect(screen.getByRole("heading", { name: "Account" })).toBeInTheDocument();
    await fill(user, "Name", "Avery");
    await fill(user, "Email", "avery@example.com");
    await press(user, "Next");
    const plan = await screen.findByRole("heading", { name: "Plan" });
    await waitFor(() => expect(plan).toHaveFocus(), patient);
    expect(screen.getByRole("progressbar", { name: "Step 2 of 3" })).toBeInTheDocument();
    await tabTo(user, screen.getByRole("radio", { name: "Free" }));
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
    await tabTo(user, screen.getByRole("switch", { name: "Send me product updates" }));
    await user.keyboard(" ");
    await press(user, "Back");
    await screen.findByRole("heading", { name: "Account" });
    expect(screen.getByLabelText("Name")).toHaveValue("Avery");
    expect(screen.getByLabelText("Email")).toHaveValue("avery@example.com");
    await press(user, "Next");
    await screen.findByRole("heading", { name: "Plan" });
    expect(screen.getByRole("radio", { name: "Team" })).toBeChecked();
    expect(screen.getByRole("switch", { name: "Send me product updates" })).toBeChecked();
    await press(user, "Next");
    await screen.findByRole("heading", { name: "Review" });
    expect(screen.getByText("avery@example.com")).toBeInTheDocument();
    expect(screen.getByText("Team")).toBeInTheDocument();
    expect(screen.getByText("Yes")).toBeInTheDocument();
    await press(user, "Finish");
    expect(await screen.findByText("Welcome, Avery", undefined, patient)).toBeInTheDocument();
  });
});

describe.each(["modal", "drawer"] as const)("a form in a %s", (kind) => {
  const open = async (user: UserEvent) => {
    await press(user, "Invite a teammate");
    return screen.findByRole("dialog", { name: "Invite a teammate" }, patient);
  };

  it(`${kind}: sending closes it, announces the result and returns focus to the button that opened it`, async () => {
    const user = userEvent.setup();
    render(<FormInOverlay kind={kind} delay={DELAY} />);
    const dialog = await open(user);
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true), patient);
    await waitFor(() => expect(within(dialog).getByLabelText("Email")).toHaveFocus(), patient);
    await user.keyboard("avery@example.com{Enter}");
    expect(await screen.findByText("Invitation sent to avery@example.com", undefined, patient)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), patient);
    await waitFor(() => expect(screen.getByRole("button", { name: "Invite a teammate" })).toHaveFocus(), patient);
  });

  it(`${kind}: an empty email is not sent, and Escape closes it without sending`, async () => {
    const user = userEvent.setup();
    render(<FormInOverlay kind={kind} delay={DELAY} />);
    const dialog = await open(user);
    await press(user, "Send invitation");
    expect(await within(dialog).findByText("Fill in this field")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Invite a teammate" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull(), patient);
    expect(screen.queryByText(/Invitation sent/)).toBeNull();
  });
});

describe("a form in a dialog, on a phone", () => {
  it("modal on a phone: the role opens as a sheet above the dialog, and choosing keeps the dialog open", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        matches: true,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    const user = userEvent.setup();
    render(<FormInOverlay kind="modal" delay={DELAY} />);
    await press(user, "Invite a teammate");
    await screen.findByRole("dialog", { name: "Invite a teammate" }, patient);
    const role = await screen.findByRole("button", { name: /Role/ }, patient);
    await tabTo(user, role);
    await user.keyboard("{Enter}");
    const sheet = await screen.findByRole("dialog", { name: "Role" }, patient);
    await waitFor(() => expect(within(sheet).getByRole("option", { name: "Viewer" })).toHaveFocus(), patient);
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Role" })).toBeNull(), patient);
    expect(screen.getByRole("dialog", { name: "Invite a teammate" })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: /Role/ })).toHaveFocus(), patient);
    expect(screen.getByRole("button", { name: /Role/ })).toHaveTextContent("Editor");
  });
});

describe("type the name to confirm", () => {
  it("type the name: Cancel has focus first, and Delete turns on only for the exact name", async () => {
    const user = userEvent.setup();
    render(<TypeTheName />);
    await press(user, "Delete site");
    const dialog = await screen.findByRole("alertdialog", { name: "Delete this site?" }, patient);
    await waitFor(() => expect(within(dialog).getByRole("button", { name: "Cancel" })).toHaveFocus(), patient);
    const confirm = within(dialog).getByRole("button", { name: "Delete site" });
    expect(confirm).toBeDisabled();
    await user.tab();
    const field = within(dialog).getByLabelText("Confirmation");
    expect(field).toHaveFocus();
    await user.keyboard("Example-site");
    expect(confirm).toBeDisabled();
    await user.clear(field);
    await user.keyboard("example-site ");
    expect(confirm).toBeDisabled();
    await user.keyboard("{Backspace}");
    expect(confirm).toBeEnabled();
    await user.tab();
    await user.tab();
    expect(confirm).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(await screen.findByText("example-site was deleted", undefined, patient)).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull(), patient);
  });

  it("type the name: Escape cancels and nothing is deleted", async () => {
    const user = userEvent.setup();
    render(<TypeTheName />);
    await press(user, "Delete site");
    await screen.findByRole("alertdialog", undefined, patient);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull(), patient);
    expect(screen.queryByText(/was deleted/)).toBeNull();
    await waitFor(() => expect(screen.getByRole("button", { name: "Delete site" })).toHaveFocus(), patient);
  });
});

describe("live filters", () => {
  it("filters: the list narrows as you type, with no submit button, and the count is announced", async () => {
    const user = userEvent.setup();
    render(<LiveFilters />);
    expect(screen.queryByRole("button", { name: /submit|apply|search/i })).toBeNull();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("5 pages");
    await fill(user, "Search pages", "r");
    expect(status).toHaveTextContent("4 pages");
    await user.keyboard("o");
    expect(status).toHaveTextContent("1 page");
    // Enter does not send anything anywhere.
    await user.keyboard("{Enter}");
    expect(screen.getByLabelText("Search pages")).toHaveValue("ro");
    expect(status).toHaveTextContent("1 page");
  });

  it("filters: a switch narrows further, and Clear filters puts everything back", async () => {
    const user = userEvent.setup();
    render(<LiveFilters />);
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
    await tabTo(user, screen.getByRole("switch", { name: "Only pages with comments" }));
    await user.keyboard(" ");
    expect(screen.getByRole("status")).toHaveTextContent("2 pages");
    await press(user, "Clear filters");
    expect(screen.getByRole("status")).toHaveTextContent("5 pages");
    expect(screen.getByRole("switch", { name: "Only pages with comments" })).not.toBeChecked();
    expect(screen.queryByRole("button", { name: "Clear filters" })).toBeNull();
  });

  it("filters: choosing a status from the list narrows it", async () => {
    const user = userEvent.setup();
    render(<LiveFilters />);
    await tabTo(user, screen.getByRole("button", { name: /Status/ }));
    await user.keyboard("{Enter}");
    await screen.findByRole("listbox", undefined, patient);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("2 pages"), patient);
    expect(screen.getAllByRole("listitem").every((item) => /draft/.test(item.textContent ?? ""))).toBe(true);
  });
});

describe("field states", () => {
  it("states: disabled fields can't be focused, read-only ones can, and invalid ones say what to do", async () => {
    const user = userEvent.setup();
    const { container } = render(<FieldStates />);
    const [disabled, readOnly, invalid] = [...container.querySelectorAll("section")];
    expect(within(disabled!).getByLabelText("Name")).toBeDisabled();
    expect(within(disabled!).getByRole("switch", { name: "Weekly summary" })).toBeDisabled();

    const name = within(readOnly!).getByLabelText("Name");
    expect(name).toHaveAttribute("readonly");
    await tabTo(user, name);
    await user.keyboard("typed");
    expect(name).toHaveValue("Avery Stone");
    // Read-only text can be selected.
    (name as HTMLInputElement).select();
    expect((name as HTMLInputElement).selectionEnd).toBe("Avery Stone".length);

    const bad = within(invalid!).getByLabelText("Name");
    expect(bad).toBeInvalid();
    expect(bad).toHaveAccessibleDescription("Change this to something that fits.");
  });
});
