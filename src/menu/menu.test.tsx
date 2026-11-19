import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pencil } from "lucide-react";
import { Button, I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Menu, MenuItem, MenuItems, MenuSection, MenuSeparator, SubmenuTrigger } from "./index.ts";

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

const CSS = readFileSync(join(import.meta.dirname, "menu.css"), "utf8");
const OPTION_CSS = readFileSync(join(import.meta.dirname, "..", "select", "option.css"), "utf8");

const trigger = () => screen.getByRole("button", { name: "Open" });

function basic(props: Record<string, unknown> = {}) {
  return (
    <Menu label="Actions" trigger={<Button>Open</Button>} {...props}>
      <MenuItem id="rename" label="Rename" icon={Pencil} shortcut="Ctrl+R" />
      <MenuItem id="copy" label="Copy" description="Into the clipboard" />
      <MenuSeparator />
      <MenuItem id="delete" label="Delete" tone="danger" />
    </Menu>
  );
}

function withSubmenu(onShare = vi.fn()) {
  return (
    <Menu label="Actions" trigger={<Button>Open</Button>}>
      <MenuItem id="rename" label="Rename" />
      <SubmenuTrigger id="share" label="Share">
        <MenuItem id="email" label="Email" onAction={onShare} />
        <MenuItem id="link" label="Link" />
      </SubmenuTrigger>
      <MenuItem id="delete" label="Delete" />
    </Menu>
  );
}

describe("Menu", () => {
  it("opens a menu named by its label, with an item per entry", async () => {
    const user = userEvent.setup();
    render(basic());
    expect(trigger()).toHaveAttribute("aria-haspopup", "true");
    await user.click(trigger());
    const menu = screen.getByRole("menu");
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "RenameCtrl+R",
      "CopyInto the clipboard",
      "Delete",
    ]);
    expect(document.querySelector(".dc-popover")).not.toBeNull();
  });

  it("chooses an item with the keyboard, then closes and returns focus", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(basic({ onAction }));
    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onAction.mock.calls[0]![0]).toBe("copy");
    expect(screen.queryByRole("menu")).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(basic());
    await user.click(trigger());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("names an item by its label alone, and keeps the shortcut out of the name", async () => {
    const user = userEvent.setup();
    render(basic());
    await user.click(trigger());
    const item = screen.getByRole("menuitem", { name: "Rename" });
    expect(item).toHaveAccessibleDescription("Ctrl+R");
    const shortcut = within(item).getByText("Ctrl+R");
    expect(shortcut.tagName).toBe("KBD");
    expect(shortcut).toHaveClass("dc-menu-shortcut");
  });

  it("shows an item's icon and description", async () => {
    const user = userEvent.setup();
    render(basic());
    await user.click(trigger());
    expect(screen.getByRole("menuitem", { name: "Rename" }).querySelector("svg")).not.toBeNull();
    expect(screen.getByRole("menuitem", { name: "Copy" })).toHaveAccessibleDescription("Into the clipboard");
  });

  it("marks every tone on the item", async () => {
    const user = userEvent.setup();
    render(basic());
    await user.click(trigger());
    expect(screen.getByRole("menuitem", { name: "Delete" })).toHaveAttribute("data-tone", "danger");
    expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveAttribute("data-tone", "neutral");
    expect(CSS).toMatch(/\[data-tone="danger"\][^{]*\{[^}]*var\(--dc-color-danger\)/);
    expect(CSS).toMatch(/\[data-tone="danger"\]\[data-focused\][^{]*\{[^}]*var\(--dc-color-on-danger-soft\)/);
  });

  it("gives a section a title that names the group, and draws separators", async () => {
    const user = userEvent.setup();
    render(
      <Menu label="Actions" trigger={<Button>Open</Button>}>
        <MenuSection title="Edit">
          <MenuItem id="cut" label="Cut" />
        </MenuSection>
        <MenuSeparator />
        <MenuSection title="Danger zone">
          <MenuItem id="wipe" label="Wipe" tone="danger" />
        </MenuSection>
      </Menu>,
    );
    await user.click(trigger());
    expect(screen.getByRole("group", { name: "Edit" })).toContainElement(screen.getByRole("menuitem", { name: "Cut" }));
    expect(screen.getByRole("group", { name: "Danger zone" })).toBeInTheDocument();
    expect(screen.getByRole("separator")).toHaveClass("dc-menu-separator");
  });

  it("takes entries as data with MenuItems", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    render(
      <Menu label="Account" trigger={<Button>Open</Button>}>
        <MenuItems
          items={[
            { id: "profile", label: "Profile", description: "Your details", href: "/profile" },
            { id: "out", label: "Sign out", tone: "danger", onAction },
          ]}
        />
      </Menu>,
    );
    await user.click(trigger());
    expect(screen.getByRole("menuitem", { name: "Profile" })).toHaveAttribute("href", "/profile");
    await user.click(screen.getByRole("menuitem", { name: "Sign out" }));
    expect(onAction).toHaveBeenCalledOnce();
  });

  it("draws an entry that is a link like any other entry, without the link's underline", () => {
    // An entry with href is an <a>, which the browser underlines; in a menu it
    // reads as one more choice, as it does to a screen reader.
    expect(CSS).toMatch(/\.dc-menu-item\s*\{[^}]*text-decoration:\s*none/);
  });

  it("passes axe, open", async () => {
    const user = userEvent.setup();
    render(basic());
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });

  describe("selection", () => {
    const choices = (props: Record<string, unknown>) => (
      <Menu label="View" trigger={<Button>Open</Button>} {...props}>
        <MenuItem id="list" label="List" />
        <MenuItem id="grid" label="Grid" />
      </Menu>
    );

    it("selects one item, shows it with a check, and closes", async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      render(choices({ selectionMode: "single", defaultSelectedKeys: ["list"], onSelectionChange }));
      await user.click(trigger());
      const list = screen.getByRole("menuitemradio", { name: "List" });
      expect(list).toHaveAttribute("aria-checked", "true");
      expect(list.querySelector(".dc-option-check")).not.toBeNull();
      expect(screen.getByRole("menuitemradio", { name: "Grid" }).querySelector(".dc-option-check")).toBeNull();
      await user.click(screen.getByRole("menuitemradio", { name: "Grid" }));
      expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(["grid"]);
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("selects several items and stays open", async () => {
      const user = userEvent.setup();
      const onSelectionChange = vi.fn();
      render(choices({ selectionMode: "multiple", onSelectionChange }));
      await user.click(trigger());
      await user.click(screen.getByRole("menuitemcheckbox", { name: "List" }));
      await user.click(screen.getByRole("menuitemcheckbox", { name: "Grid" }));
      expect(screen.getByRole("menu")).toBeInTheDocument();
      expect([...onSelectionChange.mock.lastCall![0]].sort()).toEqual(["grid", "list"]);
      expect(screen.getAllByRole("menuitemcheckbox").every((item) => item.querySelector(".dc-option-check"))).toBe(true);
    });
  });

  describe("submenus", () => {
    it("submenu opens with ArrowRight and closes with ArrowLeft", async () => {
      const user = userEvent.setup();
      render(withSubmenu());
      await user.tab();
      await user.keyboard("{Enter}{ArrowDown}");
      const share = screen.getByRole("menuitem", { name: "Share" });
      expect(share).toHaveFocus();
      expect(share).toHaveAttribute("aria-haspopup", "menu");
      await user.keyboard("{ArrowRight}");
      const submenu = await screen.findByRole("menu", { name: "Share" });
      expect(within(submenu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Email", "Link"]);
      expect(within(submenu).getByRole("menuitem", { name: "Email" })).toHaveFocus();
      await user.keyboard("{ArrowLeft}");
      await waitFor(() => expect(screen.queryByRole("menu", { name: "Share" })).toBeNull());
      expect(screen.getByRole("menuitem", { name: "Share" })).toHaveFocus();
    });

    it("chooses an item in the submenu", async () => {
      const user = userEvent.setup();
      const onShare = vi.fn();
      render(withSubmenu(onShare));
      await user.tab();
      await user.keyboard("{Enter}{ArrowDown}{ArrowRight}");
      await screen.findByRole("menu", { name: "Share" });
      await user.keyboard("{Enter}");
      expect(onShare).toHaveBeenCalledOnce();
      expect(screen.queryByRole("menu")).toBeNull();
    });

    it("marks the trigger item with a chevron", async () => {
      const user = userEvent.setup();
      render(withSubmenu());
      await user.click(trigger());
      expect(screen.getByRole("menuitem", { name: "Share" }).querySelector(".dc-menu-chevron")).not.toBeNull();
    });
  });

  describe("at phone width", () => {
    const open = async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(withSubmenu());
      await user.click(trigger());
      return user;
    };

    it("opens as a sheet around a labelled menu, with focus on the first item", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(basic());
      await user.click(trigger());
      const dialog = screen.getByRole("dialog", { name: "Actions" });
      expect(dialog.closest(".dc-sheet")).not.toBeNull();
      expect(document.querySelector(".dc-popover")).toBeNull();
      expect(within(dialog).getByRole("menu")).toBeInTheDocument();
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveFocus();
    });

    it("closes on Escape and returns focus to the trigger", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(basic());
      await user.click(trigger());
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
      await waitFor(() => expect(trigger()).toHaveFocus());
    });

    it("opens a submenu in the same sheet, with a back control and no second popover", async () => {
      const user = await open();
      await user.click(screen.getByRole("menuitem", { name: "Share" }));
      const dialog = screen.getByRole("dialog", { name: "Actions" });
      expect(screen.getAllByRole("dialog")).toHaveLength(1);
      expect(document.querySelector(".dc-popover")).toBeNull();
      expect(within(dialog).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Back", "Email", "Link"]);
      expect(within(dialog).getByRole("menu", { name: "Share" })).toBeInTheDocument();
      expect(screen.getByRole("menuitem", { name: "Back" })).toHaveFocus();
    });

    it("goes back with the back control, and focuses the trigger item", async () => {
      const user = await open();
      await user.click(screen.getByRole("menuitem", { name: "Share" }));
      await user.click(screen.getByRole("menuitem", { name: "Back" }));
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Rename", "Share", "Delete"]);
      await waitFor(() => expect(screen.getByRole("menuitem", { name: "Share" })).toHaveFocus());
    });

    it("goes back on Escape, not closing the sheet, then closes on the next Escape", async () => {
      const user = await open();
      await user.keyboard("{ArrowDown}{Enter}");
      expect(screen.getByRole("menuitem", { name: "Back" })).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      await waitFor(() => expect(screen.getByRole("menuitem", { name: "Share" })).toHaveFocus());
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("goes back on ArrowLeft", async () => {
      const user = await open();
      await user.keyboard("{ArrowDown}{Enter}");
      await user.keyboard("{ArrowLeft}");
      await waitFor(() => expect(screen.getByRole("menuitem", { name: "Share" })).toHaveFocus());
    });

    it("chooses an item in the submenu and closes the sheet", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      const onShare = vi.fn();
      render(withSubmenu(onShare));
      await user.click(trigger());
      await user.click(screen.getByRole("menuitem", { name: "Share" }));
      await user.click(screen.getByRole("menuitem", { name: "Email" }));
      expect(onShare).toHaveBeenCalledOnce();
      expect(screen.queryByRole("dialog")).toBeNull();
    });

    it("starts at the top level each time it opens", async () => {
      const user = await open();
      await user.click(screen.getByRole("menuitem", { name: "Share" }));
      await user.keyboard("{Escape}{Escape}");
      await user.click(trigger());
      expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Rename", "Share", "Delete"]);
    });

    it("says back in the active language", async () => {
      mockMedia(true);
      const user = userEvent.setup();
      render(<I18nProvider locale="de-DE">{withSubmenu()}</I18nProvider>);
      await user.click(trigger());
      await user.click(screen.getByRole("menuitem", { name: "Share" }));
      expect(screen.getByRole("menuitem", { name: "Zurück" })).toBeInTheDocument();
    });

    it("passes axe as a sheet, and inside a submenu", async () => {
      const user = await open();
      await expectNoAxeViolations(document.body);
      await user.click(screen.getByRole("menuitem", { name: "Share" }));
      await expectNoAxeViolations(document.body);
    });
  });

  describe("styles", () => {
    it("draws items like the Select list, by sharing its option rules", async () => {
      const user = userEvent.setup();
      render(basic());
      await user.click(trigger());
      expect(screen.getByRole("menuitem", { name: "Rename" })).toHaveClass("dc-option", "dc-menu-item");
      expect(OPTION_CSS).toMatch(/@media \(pointer: coarse\)\s*\{\s*\.dc-option\s*\{\s*min-height:\s*var\(--dc-touch-target\)/);
    });

    it("draws the separator with a border, which forced colours keeps", () => {
      expect(CSS).toMatch(/\.dc-menu-separator\s*\{[^}]*border-block-start:/);
    });

    it("uses system colours for a highlighted danger item in forced colours", () => {
      const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
      expect(forced).toMatch(/\[data-tone="danger"\]\[data-focused\]/);
      expect(forced).toMatch(/Highlight/);
      expect(forced).toMatch(/HighlightText/);
    });
  });
});
