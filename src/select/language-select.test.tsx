import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { LanguageSelect } from "./language-select.tsx";

const LOCALES = [
  { id: "en", name: "English" },
  { id: "fr", name: "Français" },
  { id: "de", name: "Deutsch" },
];

function Controlled({ onChange }: { onChange?: (id: string) => void }) {
  const [value, setValue] = useState("fr");
  return (
    <LanguageSelect
      locales={LOCALES}
      value={value}
      onChange={(id) => {
        setValue(id);
        onChange?.(id);
      }}
    />
  );
}

describe("LanguageSelect", () => {
  it("is a labelled Select showing the chosen language in its own name", () => {
    render(<Controlled />);
    const trigger = screen.getByRole("button", { name: /Language/ });
    expect(trigger).toHaveTextContent("Français");
    expect(document.querySelector(".dc-select")).toBeInTheDocument();
  });

  it("lists every language by its own name, each option carrying its lang", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.click(screen.getByRole("button", { name: /Language/ }));
    const options = screen.getAllByRole("option");
    expect(options.map((option) => option.textContent)).toEqual(["English", "Français", "Deutsch"]);
    expect(options.map((option) => option.getAttribute("lang"))).toEqual(["en", "fr", "de"]);
    expect(within(options[2]!).getByText("Deutsch")).toHaveAttribute("lang", "de");
    expect(options[1]).toHaveAttribute("aria-selected", "true");
  });

  it("sets lang on the language shown in the trigger, and changes it with the choice", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    const trigger = screen.getByRole("button", { name: /Language/ });
    expect(within(trigger).getByText("Français")).toHaveAttribute("lang", "fr");
    await user.click(trigger);
    await user.click(screen.getByRole("option", { name: "Deutsch" }));
    expect(within(screen.getByRole("button", { name: /Language|Sprache/ })).getByText("Deutsch")).toHaveAttribute("lang", "de");
  });

  it("calls onChange with the chosen id, by pointer and by keyboard", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<Controlled onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: /Language/ }));
    await user.click(screen.getByRole("option", { name: "Deutsch" }));
    expect(onChange).toHaveBeenLastCalledWith("de");
    expect(screen.getByRole("button", { name: /Language/ })).toHaveTextContent("Deutsch");
    screen.getByRole("button", { name: /Language/ }).focus();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowUp}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("fr");
  });

  it("takes its label from the locale, and from a prop", () => {
    const { unmount } = render(
      <I18nProvider locale="de">
        <Controlled />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: /Sprache/ })).toBeInTheDocument();
    unmount();
    render(<LanguageSelect locales={LOCALES} value="en" onChange={() => {}} label="Site language" />);
    expect(screen.getByRole("button", { name: /Site language/ })).toBeInTheDocument();
  });

  it("passes axe", async () => {
    const { container } = render(<Controlled />);
    await expectNoAxeViolations(container);
  });
});
