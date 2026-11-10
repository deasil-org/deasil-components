import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button, DialogTrigger, I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { ResponsiveOverlay } from "../shared/responsive-overlay.tsx";
import { AlertDialog, Dialog, Drawer, Modal, Popover, Tooltip } from "./index.ts";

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

const css = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
const DIALOG_CSS = css("dialog.css");
const POPOVER_CSS = css("popover.css");
const open = () => screen.getByRole("button", { name: "Open" });

/** The body of the first rule for `selector` in `source`. */
function rule(source: string, selector: string): string {
  const escaped = selector.replace(/[.[\]"=()]/g, "\\$&");
  return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? "";
}

/** The body of the first `@media` block that starts with `query`. */
function media(source: string, query: string): string {
  const start = source.indexOf(`@media ${query}`);
  if (start < 0) return "";
  const end = source.indexOf("\n  }\n", start);
  return source.slice(start, end);
}

describe("Modal", () => {
  const modal = (props: Record<string, unknown> = {}) => (
    <>
      <p>Page content</p>
      <Modal title="Edit profile" trigger={<Button>Open</Button>} {...props}>
        <p>Body text</p>
      </Modal>
    </>
  );

  it("opens a dialog named by its title and holds the content", async () => {
    const user = userEvent.setup();
    render(modal());
    await user.click(open());
    const dialog = screen.getByRole("dialog", { name: "Edit profile" });
    expect(dialog).toHaveTextContent("Body text");
    expect(dialog.closest(".dc-modal")).toHaveAttribute("data-size", "md");
  });

  it.each(["sm", "md", "lg"] as const)("renders size %s", async (size) => {
    const user = userEvent.setup();
    render(modal({ size }));
    await user.click(open());
    expect(document.querySelector(".dc-modal")).toHaveAttribute("data-size", size);
  });

  it("always has a close button, labelled in the active language", async () => {
    const user = userEvent.setup();
    const { unmount } = render(modal());
    await user.click(open());
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    render(<I18nProvider locale="fr">{modal()}</I18nProvider>);
    await user.click(open());
    expect(screen.getByRole("button", { name: "Fermer" })).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(modal());
    await user.click(open());
    expect(screen.getByRole("dialog")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(open()).toHaveFocus());
  });

  it("makes the background inert while open", async () => {
    const user = userEvent.setup();
    render(modal());
    expect(screen.getByText("Page content").closest("[aria-hidden='true']")).toBeNull();
    await user.click(open());
    expect(screen.getByText("Page content").closest("[aria-hidden='true']")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "Open" })).toBeNull();
    await user.keyboard("{Escape}");
    expect(screen.getByText("Page content").closest("[aria-hidden='true']")).toBeNull();
  });

  it("closes on a press outside, unless it is not dismissable", async () => {
    const user = userEvent.setup();
    const { unmount } = render(modal());
    await user.click(open());
    await user.click(document.querySelector(".dc-modal-overlay")!);
    expect(screen.queryByRole("dialog")).toBeNull();
    unmount();
    render(modal({ isDismissable: false }));
    await user.click(open());
    await user.click(document.querySelector(".dc-modal-overlay")!);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("works controlled, without a trigger", async () => {
    const onOpenChange = vi.fn();
    render(
      <Modal title="Controlled" isOpen onOpenChange={onOpenChange}>
        Hi
      </Modal>,
    );
    await userEvent.setup().keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("can hide its visible title and still name the dialog", async () => {
    const user = userEvent.setup();
    render(modal({ hideTitle: true }));
    await user.click(open());
    expect(screen.getByRole("dialog", { name: "Edit profile" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Edit profile" })).toBeNull();
  });

  it("passes axe", async () => {
    const user = userEvent.setup();
    render(modal());
    await user.click(open());
    await expectNoAxeViolations(document.body);
  });

  it("sizes to 480, 640 and 880px, fills a phone and contains scroll", () => {
    expect(rule(DIALOG_CSS, '.dc-modal[data-size="sm"]')).toMatch(/max-width:\s*480px/);
    expect(rule(DIALOG_CSS, '.dc-modal[data-size="md"]')).toMatch(/max-width:\s*640px/);
    expect(rule(DIALOG_CSS, '.dc-modal[data-size="lg"]')).toMatch(/max-width:\s*880px/);
    expect(rule(DIALOG_CSS, ".dc-modal")).toMatch(/overscroll-behavior:\s*contain/);
    const phone = media(DIALOG_CSS, "(max-width: 600px)");
    expect(phone).toMatch(/100dvh/);
    expect(phone).toMatch(/safe-area-inset-top/);
    expect(phone).toMatch(/safe-area-inset-bottom/);
    expect(phone).toMatch(/max-width:\s*none/);
  });
});

describe("Dialog", () => {
  it("does not pass an outer overlay's name on to a Dialog inside it", async () => {
    const user = userEvent.setup();
    render(
      <DialogTrigger>
        <Button>Open</Button>
        <ResponsiveOverlay label="Outer name" hasDialog>
          <Dialog title="Inner title">Content</Dialog>
        </ResponsiveOverlay>
      </DialogTrigger>,
    );
    await user.click(open());
    expect(await screen.findByRole("dialog", { name: "Inner title" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Outer name" })).toBeNull();
  });

  it("names a dialog opened from inside a labelled sheet by its own title", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(
      <DialogTrigger>
        <Button>Open</Button>
        <ResponsiveOverlay label="Outer name" hasDialog>
          <Modal title="Alert title" trigger={<Button>Open nested</Button>}>
            Content
          </Modal>
        </ResponsiveOverlay>
      </DialogTrigger>,
    );
    await user.click(open());
    await user.click(await screen.findByRole("button", { name: "Open nested" }));
    expect(screen.getByRole("dialog", { name: "Alert title" })).toBeInTheDocument();
  });
});

describe("AlertDialog", () => {
  const alert = (props: Record<string, unknown> = {}) => (
    <AlertDialog
      title="Delete site"
      trigger={<Button>Open</Button>}
      confirmLabel="Delete"
      onConfirm={() => {}}
      {...props}
    >
      This cannot be undone.
    </AlertDialog>
  );

  it("is an alertdialog named by its title and described by its text", async () => {
    const user = userEvent.setup();
    render(alert());
    await user.click(open());
    const dialog = screen.getByRole("alertdialog", { name: "Delete site" });
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");
  });

  it("puts initial focus on Cancel, not on the destructive action", async () => {
    const user = userEvent.setup();
    render(alert());
    await user.click(open());
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
  });

  it("confirms, calls onConfirm and closes", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(alert({ onConfirm }));
    await user.click(open());
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("cancels without calling onConfirm", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(alert({ onConfirm }));
    await user.click(open());
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("uses the danger tone by default and takes another tone", async () => {
    const user = userEvent.setup();
    const { unmount } = render(alert());
    await user.click(open());
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("data-tone", "danger");
    unmount();
    render(alert({ tone: "accent" }));
    await user.click(open());
    expect(screen.getByRole("button", { name: "Delete" })).toHaveAttribute("data-tone", "accent");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(alert());
    await user.click(open());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await waitFor(() => expect(open()).toHaveFocus());
  });

  it("does not close on a press outside", async () => {
    const user = userEvent.setup();
    render(alert());
    await user.click(open());
    await user.click(document.querySelector(".dc-modal-overlay")!);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  describe("with confirmText", () => {
    const typed = () => screen.getByRole("textbox");
    const confirm = () => screen.getByRole("button", { name: "Delete" });

    it("names the exact text to type and links the hint to the input", async () => {
      const user = userEvent.setup();
      render(alert({ confirmText: "my-site" }));
      await user.click(open());
      expect(typed()).toHaveAccessibleDescription("Type my-site to confirm");
      expect(typed()).toHaveAccessibleName("Confirmation");
    });

    it("keeps confirm disabled until the typed value matches exactly", async () => {
      const user = userEvent.setup();
      const onConfirm = vi.fn();
      render(alert({ confirmText: "my-site", onConfirm }));
      await user.click(open());
      expect(confirm()).toBeDisabled();
      await user.type(typed(), "my-sit");
      expect(confirm()).toBeDisabled();
      await user.type(typed(), "e");
      expect(confirm()).toBeEnabled();
      await user.click(confirm());
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it("is case-sensitive and does not trim", async () => {
      const user = userEvent.setup();
      render(alert({ confirmText: "my-site" }));
      await user.click(open());
      await user.type(typed(), "MY-SITE");
      expect(confirm()).toBeDisabled();
      await user.clear(typed());
      await user.type(typed(), " my-site");
      expect(confirm()).toBeDisabled();
      await user.clear(typed());
      await user.type(typed(), "my-site ");
      expect(confirm()).toBeDisabled();
    });

    it("starts empty and disabled each time it opens", async () => {
      const user = userEvent.setup();
      render(alert({ confirmText: "go" }));
      await user.click(open());
      await user.type(typed(), "go");
      await user.click(screen.getByRole("button", { name: "Cancel" }));
      await user.click(open());
      expect(typed()).toHaveValue("");
      expect(confirm()).toBeDisabled();
    });

    it("has no input without confirmText", async () => {
      const user = userEvent.setup();
      render(alert());
      await user.click(open());
      expect(screen.queryByRole("textbox")).toBeNull();
    });

    it("says its words in the active language", async () => {
      const user = userEvent.setup();
      render(<I18nProvider locale="de">{alert({ confirmText: "x" })}</I18nProvider>);
      await user.click(open());
      expect(screen.getByRole("button", { name: "Abbrechen" })).toBeInTheDocument();
      expect(typed()).toHaveAccessibleDescription("Geben Sie x zur Bestätigung ein");
    });
  });

  it("passes axe, with a confirmation", async () => {
    const user = userEvent.setup();
    render(alert({ confirmText: "my-site" }));
    await user.click(open());
    await expectNoAxeViolations(document.body);
  });
});

describe("Drawer", () => {
  const drawer = (props: Record<string, unknown> = {}) => (
    <Drawer title="Navigation" trigger={<Button>Open</Button>} {...props}>
      <p>Links</p>
    </Drawer>
  );
  const panel = () => document.querySelector(".dc-drawer")!;

  it("opens at the end by default", async () => {
    const user = userEvent.setup();
    render(drawer());
    await user.click(open());
    expect(screen.getByRole("dialog", { name: "Navigation" })).toBeInTheDocument();
    expect(panel()).toHaveAttribute("data-placement", "end");
  });

  it.each(["start", "end", "bottom"] as const)("renders placement %s", async (placement) => {
    const user = userEvent.setup();
    render(drawer({ placement }));
    await user.click(open());
    expect(panel()).toHaveAttribute("data-placement", placement);
  });

  it.each(["start", "end"] as const)("renders %s as bottom on a phone", async (placement) => {
    mockMedia(true);
    const user = userEvent.setup();
    render(drawer({ placement }));
    await user.click(open());
    expect(panel()).toHaveAttribute("data-placement", "bottom");
  });

  it.each(["start", "end"] as const)("uses narrowPlacement %s on a phone", async (narrowPlacement) => {
    mockMedia(true);
    const user = userEvent.setup();
    render(drawer({ placement: "end", narrowPlacement }));
    await user.click(open());
    expect(panel()).toHaveAttribute("data-placement", narrowPlacement);
  });

  it("ignores narrowPlacement on a wide screen", async () => {
    const user = userEvent.setup();
    render(drawer({ placement: "end", narrowPlacement: "start" }));
    await user.click(open());
    expect(panel()).toHaveAttribute("data-placement", "end");
  });

  it("has a close button, closes on Escape and returns focus", async () => {
    const user = userEvent.setup();
    render(drawer());
    await user.click(open());
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(open()).toHaveFocus());
  });

  it("makes the background inert while open", async () => {
    const user = userEvent.setup();
    render(
      <>
        <p>Page content</p>
        {drawer()}
      </>,
    );
    await user.click(open());
    expect(screen.getByText("Page content").closest("[aria-hidden='true']")).not.toBeNull();
  });

  it("passes axe", async () => {
    const user = userEvent.setup();
    render(drawer());
    await user.click(open());
    await expectNoAxeViolations(document.body);
  });

  it("slides with the normal motion duration, on logical sides, and contains scroll", () => {
    expect(DIALOG_CSS).toMatch(/\.dc-drawer\[data-entering\][\s\S]*?animation:[^;]*var\(--dc-motion-normal\)/);
    expect(DIALOG_CSS).toMatch(/justify-content:\s*flex-start/);
    expect(DIALOG_CSS).toMatch(/:dir\(rtl\)/);
    expect(DIALOG_CSS).not.toMatch(/\b(left|right):/);
    expect(rule(DIALOG_CSS, ".dc-drawer")).toMatch(/overscroll-behavior:\s*contain/);
  });
});

describe("Popover", () => {
  const popover = () => (
    <>
      <p>Page content</p>
      <Popover label="Share options" trigger={<Button>Open</Button>}>
        <p>Rich content</p>
        <Button>Inside</Button>
      </Popover>
    </>
  );

  it("opens a named dialog beside the trigger and leaves the page usable", async () => {
    const user = userEvent.setup();
    render(popover());
    await user.click(open());
    expect(screen.getByRole("dialog", { name: "Share options" })).toHaveTextContent("Rich content");
    expect(screen.getByText("Page content")).toBeVisible();
    expect(screen.getByText("Page content")).not.toHaveAttribute("aria-hidden");
    expect(open()).toHaveAttribute("aria-expanded", "true");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(popover());
    await user.click(open());
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(open()).toHaveFocus());
  });

  it("passes axe", async () => {
    const user = userEvent.setup();
    render(popover());
    await user.click(open());
    await expectNoAxeViolations(document.body);
  });
});

describe("Tooltip", () => {
  const tip = () => (
    <Tooltip content="Save the draft" delay={0}>
      <Button>Save</Button>
    </Tooltip>
  );

  it("shows on keyboard focus and describes the trigger, which keeps its own name", async () => {
    const user = userEvent.setup();
    render(tip());
    await user.tab();
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Save the draft");
    const trigger = screen.getByRole("button", { name: "Save" });
    expect(trigger).toHaveAccessibleDescription("Save the draft");
  });

  it("shows on hover and hides when the pointer leaves", async () => {
    const user = userEvent.setup();
    render(tip());
    // React Aria opens a hover tooltip only once the last input was a pointer.
    await user.click(document.body);
    await user.hover(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.unhover(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("closes on Escape", async () => {
    const user = userEvent.setup();
    render(tip());
    await user.tab();
    await screen.findByRole("tooltip");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
  });

  it("passes axe while shown", async () => {
    const user = userEvent.setup();
    render(tip());
    await user.tab();
    await screen.findByRole("tooltip");
    await expectNoAxeViolations(document.body);
  });
});

describe("styles", () => {
  it("draws every overlay with a visible system-colour border in forced colours", () => {
    const dialogForced = media(DIALOG_CSS, "(forced-colors: active)");
    expect(dialogForced).toMatch(/\.dc-modal[\s\S]*border:[^;]*CanvasText/);
    expect(dialogForced).toMatch(/\.dc-drawer[\s\S]*border:[^;]*CanvasText/);
    const popoverForced = media(POPOVER_CSS, "(forced-colors: active)");
    expect(popoverForced).toMatch(/\.dc-tooltip[\s\S]*border:[^;]*CanvasText/);
    expect(popoverForced).toMatch(/\.dc-popover-rich[\s\S]*border:[^;]*CanvasText/);
  });

  it("stops the entry animation under reduced motion", () => {
    const reduced = media(DIALOG_CSS, "(prefers-reduced-motion: reduce)");
    expect(reduced).toContain(".dc-drawer[data-entering]");
    expect(reduced).toContain(".dc-modal[data-entering]");
    expect(reduced).toMatch(/animation:\s*none/);
  });

  it("gives overlays no z-index of their own", () => {
    expect(DIALOG_CSS).not.toMatch(/z-index/);
    expect(POPOVER_CSS).not.toMatch(/z-index/);
  });
});
