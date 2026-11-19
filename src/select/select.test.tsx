import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Globe } from "lucide-react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { ComboBox } from "./combo-box.tsx";
import { SelectOption, SelectSection } from "./option.tsx";
import { Select } from "./select.tsx";

/** A matchMedia that answers every query with `matches`. */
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

const ITEMS = [
  { id: "ca", label: "Canada", description: "North America" },
  { id: "fr", label: "France", icon: Globe },
  { id: "de", label: "Germany" },
];

const SELECT_CSS = readFileSync(join(import.meta.dirname, "select.css"), "utf8");

const group = (container: HTMLElement) => container.querySelector(".dc-field-group") as HTMLElement;

describe("Select", () => {
  const select = (props: Record<string, unknown> = {}) => (
    <Select label="Country" items={ITEMS} {...props} />
  );
  const trigger = () => screen.getByRole("button", { name: /Country/ });

  it("is a button named by the label and showing the placeholder", () => {
    render(select({ placeholder: "Choose" }));
    expect(trigger()).toHaveTextContent("Choose");
    expect(trigger()).toHaveAttribute("aria-haspopup", "listbox");
  });

  it("shows the description and says whether the field is required", () => {
    render(select({ description: "Where you live", necessity: "required" }));
    expect(trigger()).toHaveAccessibleDescription("Where you live");
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("takes its necessity words from the locale", () => {
    render(<I18nProvider locale="de-DE">{select({ necessity: "required" })}</I18nProvider>);
    expect(screen.getByText("Erforderlich")).toBeInTheDocument();
  });

  it("opens a listbox named by the label, with an option per item", async () => {
    const user = userEvent.setup();
    render(select());
    await user.click(trigger());
    const list = screen.getByRole("listbox", { name: "Country" });
    expect(
      within(list)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["CanadaNorth America", "France", "Germany"]);
    expect(document.querySelector(".dc-popover")).not.toBeNull();
  });

  it("chooses an option with the keyboard, then closes and returns focus", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(select({ onSelectionChange }));
    await user.tab();
    expect(trigger()).toHaveFocus();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onSelectionChange).toHaveBeenCalledWith("de");
    expect(screen.queryByRole("listbox")).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
    expect(trigger()).toHaveTextContent("Germany");
  });

  it("chooses an option with a pointer", async () => {
    const user = userEvent.setup();
    render(select());
    await user.click(trigger());
    await user.click(screen.getByRole("option", { name: /France/ }));
    expect(trigger()).toHaveTextContent("France");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(select());
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("marks the chosen option selected and draws a check beside it", async () => {
    const user = userEvent.setup();
    render(select({ defaultSelectedKey: "fr" }));
    await user.click(trigger());
    const option = screen.getByRole("option", { name: /France/ });
    expect(option).toHaveAttribute("aria-selected", "true");
    expect(option.querySelector(".dc-option-check")).not.toBeNull();
  });

  it("draws an option's icon, and shows it in the trigger", () => {
    render(select({ defaultSelectedKey: "fr" }));
    expect(trigger().querySelector(".dc-option-icon")).not.toBeNull();
  });

  it("hides the option's description in the trigger", () => {
    render(select({ defaultSelectedKey: "ca" }));
    expect(trigger().querySelector(".dc-select-value .dc-option-description")).not.toBeNull();
    expect(SELECT_CSS).toMatch(/\.dc-select-value \.dc-option-description\s*\{[^}]*display:\s*none/);
  });

  it("takes options in sections as children", async () => {
    const user = userEvent.setup();
    render(
      <Select label="Region">
        <SelectSection title="Americas">
          <SelectOption id="ca" label="Canada" />
        </SelectSection>
        <SelectSection title="Europe">
          <SelectOption id="fr" label="France" />
        </SelectSection>
      </Select>,
    );
    await user.click(screen.getByRole("button", { name: /Region/ }));
    expect(screen.getByRole("group", { name: "Americas" })).toContainElement(
      screen.getByRole("option", { name: "Canada" }),
    );
    expect(screen.getByRole("group", { name: "Europe" })).toBeInTheDocument();
  });

  it("posts the chosen key under its name", () => {
    const { container } = render(<form>{select({ name: "country", defaultSelectedKey: "de" })}</form>);
    expect(new FormData(container.querySelector("form")!).get("country")).toBe("de");
  });

  // React Aria's Select cannot go back to nothing once something is chosen.
  describe("an entry that chooses nothing", () => {
    const posted = (container: HTMLElement) => new FormData(container.querySelector("form")!).get("country");

    it("comes first, in emptyOption's words, and shows while nothing is chosen", async () => {
      const user = userEvent.setup();
      const { container } = render(<form>{select({ name: "country", emptyOption: "None" })}</form>);
      expect(trigger()).toHaveTextContent("None");
      expect(posted(container)).toBe("");
      await user.click(trigger());
      const options = within(screen.getByRole("listbox")).getAllByRole("option");
      expect(options.map((option) => option.textContent)).toEqual(["None", "CanadaNorth America", "France", "Germany"]);
      expect(options[0]).toHaveAttribute("aria-selected", "true");
    });

    it("clears a choice, reports null and posts an empty value", async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      const { container } = render(
        <form>{select({ name: "country", emptyOption: "None", defaultSelectedKey: "fr", onSelectionChange })}</form>,
      );
      expect(posted(container)).toBe("fr");
      await user.click(trigger());
      await user.click(screen.getByRole("option", { name: "None" }));
      expect(onSelectionChange).toHaveBeenLastCalledWith(null);
      expect(trigger()).toHaveTextContent("None");
      expect(posted(container)).toBe("");
    });

    it("stands for a controlled null", () => {
      render(select({ emptyOption: "None", selectedKey: null }));
      expect(trigger()).toHaveTextContent("None");
    });

    it("works with options written as children", async () => {
      const user = userEvent.setup();
      render(
        <Select label="Country" emptyOption="None">
          <SelectOption id="fr" label="France" />
        </Select>,
      );
      await user.click(trigger());
      expect(within(screen.getByRole("listbox")).getAllByRole("option").map((option) => option.textContent)).toEqual([
        "None",
        "France",
      ]);
    });
  });

  describe("states", () => {
    it("is required: marked required, and invalid when empty on submit", async () => {
      const user = userEvent.setup();
      render(
        <form>
          {select({ isRequired: true, name: "country", errorMessage: "Pick a country" })}
          <button type="submit">Send</button>
        </form>,
      );
      expect(document.querySelector(".dc-field")).toHaveAttribute("data-required");
      await user.click(screen.getByRole("button", { name: "Send" }));
      expect(document.querySelector(".dc-field")).toHaveAttribute("data-invalid");
      expect(screen.getByText("Pick a country")).toBeInTheDocument();
    });

    it("shows the error and links it as the trigger's description when invalid", () => {
      render(select({ isInvalid: true, errorMessage: "That is not allowed" }));
      expect(trigger()).toHaveAccessibleDescription("That is not allowed");
      expect(document.querySelector(".dc-field-group")).toHaveAttribute("data-invalid");
    });

    it("shows no error while valid", () => {
      render(select({ errorMessage: "That is not allowed" }));
      expect(screen.queryByText("That is not allowed")).toBeNull();
    });

    it("is not focusable or openable when disabled", async () => {
      const user = userEvent.setup();
      const { container } = render(select({ isDisabled: true }));
      expect(trigger()).toBeDisabled();
      expect(group(container)).toHaveAttribute("data-disabled");
      await user.click(trigger());
      expect(screen.queryByRole("listbox")).toBeNull();
    });

    it("shows a spinner and marks the group busy while pending", () => {
      const { container } = render(select({ isPending: true }));
      expect(group(container)).toHaveAttribute("aria-busy", "true");
      expect(screen.getByRole("progressbar", { name: "Loading" })).toBeInTheDocument();
    });

    it("is not busy otherwise", () => {
      const { container } = render(select());
      expect(group(container)).not.toHaveAttribute("aria-busy");
      expect(screen.queryByRole("progressbar")).toBeNull();
    });

    it("takes the spinner's words from the locale", () => {
      render(<I18nProvider locale="fr-CA">{select({ isPending: true })}</I18nProvider>);
      expect(screen.getByRole("progressbar", { name: "Chargement" })).toBeInTheDocument();
    });
  });

  describe("at phone width", () => {
    it("opens as a sheet at phone width", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(select());
      await user.click(trigger());
      const dialog = screen.getByRole("dialog", { name: "Country" });
      expect(dialog.closest(".dc-sheet")).not.toBeNull();
      expect(document.querySelector(".dc-popover")).toBeNull();
      expect(within(dialog).getByRole("listbox", { name: "Country" })).toBeInTheDocument();
    });

    it("moves focus to the first option when none is selected", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(select());
      await user.click(trigger());
      expect(screen.getByRole("option", { name: /Canada/ })).toHaveFocus();
    });

    it("moves focus to the selected option", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(select({ defaultSelectedKey: "de" }));
      await user.click(trigger());
      expect(screen.getByRole("option", { name: "Germany" })).toHaveFocus();
    });

    it("chooses with the keyboard, then closes and returns focus to the trigger", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(select());
      await user.click(trigger());
      await user.keyboard("{ArrowDown}{Enter}");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(trigger()).toHaveTextContent("France");
      await waitFor(() => expect(trigger()).toHaveFocus());
    });

    it("closes on Escape", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(select());
      await user.click(trigger());
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
      await waitFor(() => expect(trigger()).toHaveFocus());
    });

    it("shows the chosen value from sections, and focuses it", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(
        <Select label="Region" defaultSelectedKey="fr">
          <SelectSection title="Europe">
            <SelectOption id="fr" label="France" />
          </SelectSection>
        </Select>,
      );
      expect(screen.getByRole("button", { name: /Region/ })).toHaveTextContent("France");
      await user.click(screen.getByRole("button", { name: /Region/ }));
      expect(screen.getByRole("option", { name: "France" })).toHaveFocus();
    });

    it("passes axe as a sheet", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(select());
      await user.click(trigger());
      await expectNoAxeViolations(document.body);
    });
  });

  it("passes axe closed, open, and invalid", async () => {
    const user = userEvent.setup();
    const { container } = render(select({ isInvalid: true, errorMessage: "No", description: "Hi" }));
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });
});

describe("ComboBox", () => {
  const combo = (props: Record<string, unknown> = {}) => <ComboBox label="Country" items={ITEMS} {...props} />;
  const input = () => screen.getByRole("combobox", { name: /Country/ });

  it("is a combobox named by the label, with a placeholder", () => {
    render(combo({ placeholder: "Search" }));
    expect(input()).toHaveAttribute("placeholder", "Search");
  });

  it("filters the options as the person types", async () => {
    const user = userEvent.setup();
    render(combo());
    await user.type(input(), "ger");
    expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Germany"]);
  });

  it("shows the localized empty message when nothing matches", async () => {
    const user = userEvent.setup();
    render(<I18nProvider locale="de-DE">{combo()}</I18nProvider>);
    await user.type(input(), "zzz");
    expect(screen.getByText("Keine Treffer")).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Canada" })).toBeNull();
  });

  it("shows 'No matches' in English", async () => {
    const user = userEvent.setup();
    render(combo());
    await user.type(input(), "zzz");
    expect(screen.getByText("No matches")).toBeInTheDocument();
  });

  it("chooses an option with the keyboard and fills the field", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(combo({ onSelectionChange }));
    await user.type(input(), "f");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onSelectionChange).toHaveBeenCalledWith("fr");
    expect(input()).toHaveValue("France");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("chooses an option with a pointer", async () => {
    const user = userEvent.setup();
    render(combo());
    await user.click(screen.getByRole("button", { name: /Show suggestions/i }));
    await user.click(screen.getByRole("option", { name: /Germany/ }));
    expect(input()).toHaveValue("Germany");
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(combo());
    await user.type(input(), "f");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("keeps text that matches nothing when allowsCustomValue is set", async () => {
    const user = userEvent.setup();
    render(combo({ allowsCustomValue: true }));
    await user.type(input(), "Narnia");
    await user.tab();
    expect(input()).toHaveValue("Narnia");
  });

  it("puts back the chosen option's text when custom values are not allowed", async () => {
    const user = userEvent.setup();
    render(combo({ defaultSelectedKey: "ca" }));
    await user.type(input(), " Narnia");
    await user.tab();
    expect(input()).toHaveValue("Canada");
  });

  it("shows the description and necessity", () => {
    render(combo({ description: "Where you live", necessity: "optional" }));
    expect(input()).toHaveAccessibleDescription("Where you live");
    expect(screen.getByText("Optional")).toBeInTheDocument();
  });

  it("takes options in sections as children", async () => {
    const user = userEvent.setup();
    render(
      <ComboBox label="Region">
        <SelectSection title="Europe">
          <SelectOption id="fr" label="France" />
          <SelectOption id="de" label="Germany" />
        </SelectSection>
      </ComboBox>,
    );
    await user.type(screen.getByRole("combobox", { name: /Region/ }), "ger");
    expect(screen.getByRole("group", { name: "Europe" })).toContainElement(
      screen.getByRole("option", { name: "Germany" }),
    );
    expect(screen.queryByRole("option", { name: "France" })).toBeNull();
  });

  it("posts the chosen key under its name", () => {
    const { container } = render(<form>{combo({ name: "country", defaultSelectedKey: "de" })}</form>);
    expect(new FormData(container.querySelector("form")!).get("country")).toBe("de");
  });

  describe("states", () => {
    it("is required", () => {
      render(combo({ isRequired: true }));
      expect(input()).toBeRequired();
    });

    it("shows the error and links it when invalid", () => {
      render(combo({ isInvalid: true, errorMessage: "Pick one" }));
      expect(input()).toBeInvalid();
      expect(input()).toHaveAccessibleDescription("Pick one");
    });

    it("is not focusable when disabled", async () => {
      const user = userEvent.setup();
      render(combo({ isDisabled: true }));
      expect(input()).toBeDisabled();
      await user.tab();
      expect(input()).not.toHaveFocus();
    });

    it("is focusable, marked read-only and not editable when read-only", async () => {
      const user = userEvent.setup();
      render(combo({ isReadOnly: true, defaultSelectedKey: "ca" }));
      await user.tab();
      expect(input()).toHaveFocus();
      expect(input()).toHaveAttribute("aria-readonly", "true");
      await user.keyboard("zzz");
      expect(input()).toHaveValue("Canada");
    });

    it("shows a spinner and marks the group busy while pending", () => {
      const { container } = render(combo({ isPending: true }));
      expect(group(container)).toHaveAttribute("aria-busy", "true");
      expect(screen.getByRole("progressbar", { name: "Loading" })).toBeInTheDocument();
    });

    it("is not busy otherwise", () => {
      const { container } = render(combo());
      expect(group(container)).not.toHaveAttribute("aria-busy");
    });
  });

  describe("at phone width", () => {
    const trigger = () => screen.getByRole("combobox", { name: /Country/ });
    const sheetInput = () => within(screen.getByRole("dialog")).getByRole("combobox");
    const open = async (props: Record<string, unknown> = {}) => {
      mockMedia(true);
      const user = userEvent.setup();
      render(combo(props));
      await user.click(trigger());
      return user;
    };

    it("opens as a sheet at phone width", async () => {
      await open();
      const dialog = screen.getByRole("dialog", { name: "Country" });
      expect(dialog.closest(".dc-sheet")).not.toBeNull();
      expect(document.querySelector(".dc-popover")).toBeNull();
      expect(within(dialog).getByRole("listbox")).toBeInTheDocument();
    });

    it("puts focus in the sheet's own text input", async () => {
      await open();
      expect(sheetInput()).toHaveFocus();
    });

    it("filters the list as the person types in the sheet", async () => {
      const user = await open();
      await user.keyboard("ger");
      expect(sheetInput()).toHaveValue("ger");
      expect(screen.getAllByRole("option").map((option) => option.textContent)).toEqual(["Germany"]);
    });

    it("reaches the list by arrow keys and chooses with Enter, which closes the sheet", async () => {
      const user = await open();
      await user.keyboard("{ArrowDown}{ArrowDown}");
      expect(sheetInput()).toHaveAttribute("aria-activedescendant");
      await user.keyboard("{Enter}");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(trigger()).toHaveTextContent("France");
    });

    it("chooses with a tap, filling the field", async () => {
      const user = await open();
      await user.click(screen.getByRole("option", { name: /Germany/ }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(trigger()).toHaveTextContent("Germany");
    });

    it("closes on Escape and returns focus to the field", async () => {
      const user = await open();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
      await waitFor(() => expect(trigger()).toHaveFocus());
    });

    it("shows the localized empty message in the sheet", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(<I18nProvider locale="fr-FR">{combo()}</I18nProvider>);
      await user.click(trigger());
      await user.keyboard("zzz");
      expect(screen.getByText("Aucun résultat")).toBeInTheDocument();
    });

    it("keeps custom text when allowsCustomValue is set", async () => {
      const user = await open({ allowsCustomValue: true });
      await user.keyboard("Narnia{Enter}");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(trigger()).toHaveTextContent("Narnia");
    });

    it("shows the chosen value in the field", () => {
      mockMedia(true);
      render(combo({ defaultSelectedKey: "ca" }));
      expect(trigger()).toHaveTextContent("Canada");
    });

    describe("states", () => {
      it("is named by the label and the current value", () => {
        mockMedia(true);
        render(combo({ defaultSelectedKey: "ca" }));
        expect(screen.getByRole("combobox", { name: "Country Canada" })).toBeInTheDocument();
      });

      it("is marked required", () => {
        mockMedia(true);
        render(combo({ isRequired: true }));
        expect(trigger()).toHaveAttribute("aria-required", "true");
      });

      it("is marked invalid, with the error linked", () => {
        mockMedia(true);
        render(combo({ isInvalid: true, errorMessage: "Pick one" }));
        expect(trigger()).toHaveAttribute("aria-invalid", "true");
        expect(trigger()).toHaveAccessibleDescription("Pick one");
      });

      it("links the description", () => {
        mockMedia(true);
        render(combo({ description: "Where you live" }));
        expect(trigger()).toHaveAccessibleDescription("Where you live");
      });

      it("blocks a submit while a required field is empty, shows the error and marks the trigger", async () => {
        mockMedia(true);
        const user = userEvent.setup();
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
        render(
          <form onSubmit={onSubmit}>
            {combo({ isRequired: true, errorMessage: "Choose a country" })}
            <button type="submit">Send</button>
          </form>,
        );
        await user.click(screen.getByRole("button", { name: "Send" }));
        expect(onSubmit).not.toHaveBeenCalled();
        expect(screen.getByText("Choose a country")).toBeInTheDocument();
        expect(trigger()).toHaveAttribute("aria-invalid", "true");
        expect(trigger()).toHaveFocus();
      });

      it("submits once a required field has a value", async () => {
        mockMedia(true);
        const user = userEvent.setup();
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
        render(
          <form onSubmit={onSubmit}>
            {combo({ isRequired: true, defaultSelectedKey: "ca" })}
            <button type="submit">Send</button>
          </form>,
        );
        await user.click(screen.getByRole("button", { name: "Send" }));
        expect(onSubmit).toHaveBeenCalled();
      });

      it("opens the sheet when the label is pressed", async () => {
        mockMedia(true);
        const user = userEvent.setup();
        render(combo());
        await user.click(screen.getByText("Country", { selector: ".dc-field-label" }));
        expect(screen.getByRole("dialog", { name: "Country" })).toBeInTheDocument();
      });

      it("passes axe while required and invalid", async () => {
        mockMedia(true);
        const { container } = render(
          combo({ isRequired: true, isInvalid: true, errorMessage: "No", description: "Hi" }),
        );
        await expectNoAxeViolations(container);
      });
    });

    it("is no longer focused once the sheet has closed", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(combo());
      await user.click(trigger());
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.querySelector(".dc-combobox")).not.toHaveAttribute("data-focused");
    });

    it("does not open when read-only", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(combo({ isReadOnly: true }));
      await user.click(trigger());
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("posts custom text under its name", () => {
      mockMedia(true);
      const { container } = render(
        <form>{combo({ name: "country", allowsCustomValue: true, defaultInputValue: "Narnia" })}</form>,
      );
      expect(new FormData(container.querySelector("form")!).get("country")).toBe("Narnia");
    });

    it("passes axe as a sheet", async () => {
      await open();
      await expectNoAxeViolations(document.body);
    });
  });

  it("passes axe closed, open, and invalid", async () => {
    const user = userEvent.setup();
    const { container } = render(combo({ isInvalid: true, errorMessage: "No", description: "Hi" }));
    await expectNoAxeViolations(container);
    await user.type(input(), "f");
    await expectNoAxeViolations(document.body);
  });

  it("sets lang on the chosen item's text in the trigger when the item has one, and not otherwise", () => {
    const { unmount } = render(
      <Select
        label="Language"
        items={[{ id: "de", label: "Deutsch", lang: "de" }]}
        defaultSelectedKey="de"
      />,
    );
    expect(within(screen.getByRole("button")).getByText("Deutsch")).toHaveAttribute("lang", "de");
    unmount();
    render(<Select label="Country" items={ITEMS} defaultSelectedKey="ca" />);
    expect(within(screen.getByRole("button")).getByText("Canada")).not.toHaveAttribute("lang");
  });
});
