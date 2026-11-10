import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";

// Opening and closing a sheet moves focus in an effect; under a busy full run
// that can take longer than the default second, so every wait here is patient.
const patient = { timeout: 5000 };

// React Aria starts a 500ms timer when a dialog mounts (a VoiceOver
// workaround) that takes focus if it finds it on the dialog or on the body.
// A test that closes a sheet within that window races the timer, so the
// ordinary tests let it fire first, which makes them independent of load. The
// race itself is tested on purpose, in its own block below.
const DIALOG_TIMER_MS = 500;
const afterDialogTimer = () => new Promise((resolve) => setTimeout(resolve, DIALOG_TIMER_MS + 100));
import { ComboBox, Drawer, Modal, Select } from "../src/index.ts";

// A phone: every query matches, so the narrow layout is on.
function phone() {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: true,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => vi.unstubAllGlobals());

const COUNTRIES = [
  { id: "ca", label: "Canada" },
  { id: "fr", label: "France" },
  { id: "de", label: "Germany" },
];

/** Whether `later` comes after `earlier` in the document, which is what paints it on top. */
const isAfter = (later: Element, earlier: Element) =>
  Boolean(earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING);

describe("a Select inside a Drawer, at phone width", () => {
  const setup = () => {
    phone();
    return render(
      <Drawer title="Filters" trigger={<Button>Open filters</Button>}>
        <Select label="Country" items={COUNTRIES} />
      </Drawer>,
    );
  };
  const field = () => screen.getByRole("button", { name: /Country/ });

  it("opens as a sheet above the drawer and takes focus", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Open filters" }));
    const drawer = await screen.findByRole("dialog", { name: "Filters" }, patient);
    await afterDialogTimer();
    await user.click(field());
    const sheet = await screen.findByRole("dialog", { name: "Country" }, patient);
    expect(sheet.closest(".dc-sheet")).not.toBeNull();
    // Overlays share one layer and each is portalled to the end of the body,
    // so the sheet, opened last, is later in the document and paints above.
    const sheetOverlay = sheet.closest(".dc-sheet-overlay")!;
    const drawerOverlay = drawer.closest(".dc-drawer-overlay")!;
    expect(sheetOverlay.parentElement).toBe(document.body);
    expect(drawerOverlay.parentElement).toBe(document.body);
    expect(isAfter(sheetOverlay, drawerOverlay)).toBe(true);
    expect(sheetOverlay).toHaveClass("dc-overlay");
    expect(drawerOverlay).toHaveClass("dc-overlay");
    await waitFor(() => expect(within(sheet).getByRole("option", { name: "Canada" })).toHaveFocus(), patient);
  });

  it("returns focus to its own trigger on close, leaving the drawer open", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Open filters" }));
    await screen.findByRole("dialog", { name: "Filters" }, patient);
    await afterDialogTimer();
    await user.click(field());
    await screen.findByRole("dialog", { name: "Country" }, patient);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country" })).toBeNull(), patient);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    await waitFor(() => expect(field()).toHaveFocus(), patient);
  });

  it("keeps the drawer open after a choice and shows it in the field", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Open filters" }));
    await screen.findByRole("dialog", { name: "Filters" }, patient);
    await afterDialogTimer();
    await user.click(field());
    await screen.findByRole("dialog", { name: "Country" }, patient);
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country" })).toBeNull(), patient);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeInTheDocument();
    expect(field()).toHaveTextContent("France");
    await waitFor(() => expect(field()).toHaveFocus(), patient);
  });
});

describe("a ComboBox inside a Modal, at phone width", () => {
  const setup = () => {
    phone();
    return render(
      <Modal title="Address" trigger={<Button>Open address</Button>}>
        <ComboBox label="Country" items={COUNTRIES} />
      </Modal>,
    );
  };
  // On a phone the combobox's trigger is a button with the combobox role.
  const field = () => screen.getByRole("combobox", { name: /Country/ });

  it("opens as a sheet above the modal and takes focus", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Open address" }));
    const modal = await screen.findByRole("dialog", { name: "Address" }, patient);
    await afterDialogTimer();
    await user.click(field());
    const sheet = await screen.findByRole("dialog", { name: "Country" }, patient);
    const sheetOverlay = sheet.closest(".dc-sheet-overlay")!;
    const modalOverlay = modal.closest(".dc-modal-overlay")!;
    expect(isAfter(sheetOverlay, modalOverlay)).toBe(true);
    expect(sheetOverlay).toHaveClass("dc-overlay");
    expect(modalOverlay).toHaveClass("dc-overlay");
    await waitFor(() => expect(within(sheet).getByRole("combobox")).toHaveFocus(), patient);
  });

  it("returns focus to its own trigger on close, leaving the modal open", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Open address" }));
    await screen.findByRole("dialog", { name: "Address" }, patient);
    await afterDialogTimer();
    await user.click(field());
    await screen.findByRole("dialog", { name: "Country" }, patient);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country" })).toBeNull(), patient);
    expect(screen.getByRole("dialog", { name: "Address" })).toBeInTheDocument();
    await waitFor(() => expect(field()).toHaveFocus(), patient);
  });

  it("keeps the modal open after a choice", async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: "Open address" }));
    await screen.findByRole("dialog", { name: "Address" }, patient);
    await afterDialogTimer();
    await user.click(field());
    await screen.findByRole("dialog", { name: "Country" }, patient);
    await user.click(screen.getByRole("option", { name: "Germany" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country" })).toBeNull(), patient);
    expect(screen.getByRole("dialog", { name: "Address" })).toBeInTheDocument();
    expect(field()).toHaveTextContent("Germany");
    await waitFor(() => expect(field()).toHaveFocus(), patient);
  });
});

describe("closing a sheet inside the enclosing dialog's first half second", () => {
  // Animation frames arrive late on a busy machine. Delay them past the
  // dialog timer, so the timer fires between the sheet leaving and React
  // Aria's own focus restore, the gap in which it used to take focus.
  const lateFrames = () => {
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) =>
      window.setTimeout(() => callback(performance.now()), 650),
    );
    vi.stubGlobal("cancelAnimationFrame", (handle: number) => window.clearTimeout(handle));
  };

  it("leaves focus on a Select's trigger", async () => {
    const user = userEvent.setup();
    phone();
    render(
      <Drawer title="Filters" trigger={<Button>Open filters</Button>}>
        <Select label="Country" items={COUNTRIES} />
      </Drawer>,
    );
    await user.click(screen.getByRole("button", { name: "Open filters" }));
    await screen.findByRole("dialog", { name: "Filters" }, patient);
    await user.click(screen.getByRole("button", { name: /Country/ }));
    await screen.findByRole("dialog", { name: "Country" }, patient);
    lateFrames();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country" })).toBeNull(), patient);
    expect(screen.getByRole("button", { name: /Country/ })).toHaveFocus();
    await afterDialogTimer();
    expect(screen.getByRole("button", { name: /Country/ })).toHaveFocus();
  });

  it.each(["{Escape}", "{ArrowDown}{Enter}"])("leaves focus on a wide Select's trigger after %s", async (keys) => {
    // Desktop width: the Select opens a popover, not a sheet, and races the same timer.
    const user = userEvent.setup();
    render(
      <Drawer title="Filters" trigger={<Button>Open filters</Button>}>
        <Select label="Country" items={COUNTRIES} />
      </Drawer>,
    );
    await user.click(screen.getByRole("button", { name: "Open filters" }));
    await screen.findByRole("dialog", { name: "Filters" }, patient);
    await user.click(screen.getByRole("button", { name: /Country/ }));
    await screen.findByRole("listbox", {}, patient);
    lateFrames();
    await user.keyboard(keys);
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull(), patient);
    expect(screen.getByRole("button", { name: /Country/ })).toHaveFocus();
    await afterDialogTimer();
    expect(screen.getByRole("button", { name: /Country/ })).toHaveFocus();
  });

  it("leaves focus on a ComboBox's trigger", async () => {
    const user = userEvent.setup();
    phone();
    render(
      <Modal title="Address" trigger={<Button>Open address</Button>}>
        <ComboBox label="Country" items={COUNTRIES} />
      </Modal>,
    );
    await user.click(screen.getByRole("button", { name: "Open address" }));
    await screen.findByRole("dialog", { name: "Address" }, patient);
    await user.click(screen.getByRole("combobox", { name: /Country/ }));
    await screen.findByRole("dialog", { name: "Country" }, patient);
    lateFrames();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Country" })).toBeNull(), patient);
    expect(screen.getByRole("combobox", { name: /Country/ })).toHaveFocus();
    await afterDialogTimer();
    expect(screen.getByRole("combobox", { name: /Country/ })).toHaveFocus();
  });
});
