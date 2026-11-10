import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Globe } from "lucide-react";
import { describe, expect, it, vi } from "vitest";
import { SelectOption, SelectSection } from "../select/index.ts";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { ListBox } from "./index.ts";

const ITEMS = [
  { id: "ca", label: "Canada", description: "North America" },
  { id: "fr", label: "France", icon: Globe },
  { id: "de", label: "Germany" },
];

const OPTION_CSS = readFileSync(join(import.meta.dirname, "..", "select", "option.css"), "utf8");

describe("ListBox", () => {
  it("is a listbox named by its label, with an option per item", () => {
    render(<ListBox label="Country" items={ITEMS} />);
    const list = screen.getByRole("listbox", { name: "Country" });
    expect(within(list).getAllByRole("option").map((option) => option.textContent)).toEqual([
      "CanadaNorth America",
      "France",
      "Germany",
    ]);
  });

  it("shares the Select option anatomy and rules", () => {
    render(<ListBox label="Country" items={ITEMS} />);
    expect(screen.getByRole("option", { name: /Canada/ })).toHaveClass("dc-option");
    expect(screen.getByRole("listbox")).toHaveClass("dc-listbox");
    expect(OPTION_CSS).toMatch(/\.dc-option\s*\{/);
  });

  it("takes options and sections as children", () => {
    render(
      <ListBox label="Region">
        <SelectSection title="Americas">
          <SelectOption id="ca" label="Canada" />
        </SelectSection>
        <SelectSection title="Europe">
          <SelectOption id="fr" label="France" />
        </SelectSection>
      </ListBox>,
    );
    expect(screen.getByRole("group", { name: "Europe" })).toContainElement(screen.getByRole("option", { name: "France" }));
  });

  it("selects one option and shows it with a check", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<ListBox label="Country" items={ITEMS} selectionMode="single" onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByRole("option", { name: "France" }));
    expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(["fr"]);
    expect(screen.getByRole("option", { name: "France" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("option", { name: "France" }).querySelector(".dc-option-check")).not.toBeNull();
    expect(screen.getByRole("option", { name: "Germany" }).querySelector(".dc-option-check")).toBeNull();
  });

  it("selects several options with the keyboard", async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<ListBox label="Country" items={ITEMS} selectionMode="multiple" onSelectionChange={onSelectionChange} />);
    await user.tab();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect([...onSelectionChange.mock.lastCall![0]].sort()).toEqual(["ca", "fr"]);
    expect(screen.getAllByRole("option", { selected: true })).toHaveLength(2);
  });

  it("uses system colours for the highlighted and disabled option in forced colours", () => {
    const forced = OPTION_CSS.slice(OPTION_CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/Highlight/);
    expect(forced).toMatch(/GrayText/);
  });

  it("passes axe", async () => {
    const { container } = render(
      <ListBox label="Country" items={ITEMS} defaultSelectedKeys={["fr"]} selectionMode="single" />,
    );
    await expectNoAxeViolations(container);
  });
});
