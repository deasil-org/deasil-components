import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { Button, Dialog, DialogTrigger, I18nProvider, Input, TextField } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { CharacterCount, FieldDescription, FieldErrorText, FieldGroup, FieldLabel } from "./field.tsx";
import { ResponsiveOverlay } from "./responsive-overlay.tsx";
import { useIsNarrow } from "./use-is-narrow.ts";

type Listener = () => void;

/** A controllable matchMedia: `set` changes the match and tells every listener. */
function mockMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<Listener>();
  const addEventListener = vi.fn((_type: string, listener: Listener) => listeners.add(listener));
  const removeEventListener = vi.fn((_type: string, listener: Listener) => listeners.delete(listener));
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      addEventListener,
      removeEventListener,
    })),
  );
  return {
    addEventListener,
    removeEventListener,
    listeners,
    set(next: boolean) {
      matches = next;
      act(() => listeners.forEach((listener) => listener()));
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

function Probe() {
  return <p>{useIsNarrow() ? "narrow" : "wide"}</p>;
}

describe("useIsNarrow", () => {
  it("is false when rendered on the server, even on a phone", () => {
    mockMedia(true);
    expect(renderToString(<Probe />)).toContain("wide");
  });

  it("is true after mount when the query matches", () => {
    mockMedia(true);
    render(<Probe />);
    expect(screen.getByText("narrow")).toBeInTheDocument();
  });

  it("follows the query when it changes", () => {
    const media = mockMedia(false);
    render(<Probe />);
    expect(screen.getByText("wide")).toBeInTheDocument();
    media.set(true);
    expect(screen.getByText("narrow")).toBeInTheDocument();
    media.set(false);
    expect(screen.getByText("wide")).toBeInTheDocument();
  });

  it("asks for a phone-width screen", () => {
    mockMedia(false);
    render(<Probe />);
    expect(window.matchMedia).toHaveBeenCalledWith("(max-width: 600px)");
  });

  it("stops listening on unmount", () => {
    const media = mockMedia(false);
    const { unmount } = render(<Probe />);
    expect(media.listeners.size).toBe(1);
    unmount();
    expect(media.listeners.size).toBe(0);
    expect(media.removeEventListener).toHaveBeenCalled();
  });

  it("is false where matchMedia does not exist", () => {
    vi.stubGlobal("matchMedia", undefined);
    render(<Probe />);
    expect(screen.getByText("wide")).toBeInTheDocument();
  });
});

function Overlay() {
  return (
    <DialogTrigger defaultOpen>
      <Button>Open</Button>
      <ResponsiveOverlay label="Pick one">
        <p>Contents</p>
      </ResponsiveOverlay>
    </DialogTrigger>
  );
}

describe("ResponsiveOverlay", () => {
  it("is a popover on wide screens", () => {
    mockMedia(false);
    render(<Overlay />);
    expect(screen.getByText("Contents").closest(".dc-popover")).not.toBeNull();
    expect(document.querySelector(".dc-sheet")).toBeNull();
  });

  it("is a labelled dialog in a bottom sheet on narrow screens", () => {
    mockMedia(true);
    render(<Overlay />);
    const dialog = screen.getByRole("dialog", { name: "Pick one" });
    expect(dialog.closest(".dc-sheet")).not.toBeNull();
    expect(dialog).toContainElement(screen.getByText("Contents"));
    expect(document.querySelector(".dc-sheet-handle")).not.toBeNull();
    expect(document.querySelector(".dc-popover")).toBeNull();
  });

  it("names the children's own dialog instead of adding one", () => {
    mockMedia(true);
    render(
      <DialogTrigger defaultOpen>
        <Button>Open</Button>
        <ResponsiveOverlay label="Pick one" hasDialog>
          <Dialog>
            <p>Contents</p>
          </Dialog>
        </ResponsiveOverlay>
      </DialogTrigger>,
    );
    expect(screen.getAllByRole("dialog")).toHaveLength(1);
    expect(screen.getByRole("dialog", { name: "Pick one" }).closest(".dc-sheet")).not.toBeNull();
    expect(document.querySelector(".dc-sheet-dialog")).toBeNull();
  });

  it("names the children's own dialog on wide screens too", () => {
    mockMedia(false);
    render(
      <DialogTrigger defaultOpen>
        <Button>Open</Button>
        <ResponsiveOverlay label="Pick one" hasDialog>
          <Dialog>
            <p>Contents</p>
          </Dialog>
        </ResponsiveOverlay>
      </DialogTrigger>,
    );
    expect(screen.getByRole("dialog", { name: "Pick one", hidden: true })).toContainElement(
      screen.getByText("Contents"),
    );
  });

  it("passes popover props through on wide screens", () => {
    mockMedia(false);
    render(
      <DialogTrigger defaultOpen>
        <Button>Open</Button>
        <ResponsiveOverlay label="Pick one" placement="top" className="extra">
          <p>Contents</p>
        </ResponsiveOverlay>
      </DialogTrigger>,
    );
    const popover = screen.getByText("Contents").closest(".dc-popover")!;
    expect(popover).toHaveClass("extra");
    expect(popover).toHaveAttribute("data-placement");
  });

  it("closes the sheet on Escape", async () => {
    mockMedia(true);
    render(<Overlay />);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("closes the sheet on a press outside it", async () => {
    mockMedia(true);
    render(<Overlay />);
    await userEvent.click(document.querySelector(".dc-sheet-overlay")!);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("switches between popover and sheet as the screen changes", () => {
    const media = mockMedia(false);
    render(<Overlay />);
    expect(document.querySelector(".dc-popover")).not.toBeNull();
    media.set(true);
    expect(screen.getByRole("dialog", { name: "Pick one" })).toBeInTheDocument();
    expect(document.querySelector(".dc-popover")).toBeNull();
  });

  it("passes axe as a sheet", async () => {
    mockMedia(true);
    render(<Overlay />);
    await expectNoAxeViolations(document.body);
  });
});

describe("field anatomy", () => {
  it("shows the localized required word", () => {
    render(<FieldLabel necessity="required">Email</FieldLabel>);
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("shows the optional word, and none without a necessity", () => {
    const { rerender } = render(<FieldLabel necessity="optional">Email</FieldLabel>);
    expect(screen.getByText("Optional")).toBeInTheDocument();
    rerender(<FieldLabel>Email</FieldLabel>);
    expect(screen.queryByText("Optional")).toBeNull();
  });

  it("takes the marker word from the locale", () => {
    render(
      <I18nProvider locale="fr">
        <FieldLabel necessity="required">Courriel</FieldLabel>
      </I18nProvider>,
    );
    expect(screen.getByText("Obligatoire")).toBeInTheDocument();
  });

  it("announces how much of the limit is used, politely", () => {
    render(<CharacterCount value="hello" max={20} />);
    const count = screen.getByText("5 of 20 characters");
    expect(count).toHaveAttribute("aria-live", "polite");
    expect(count).not.toHaveAttribute("data-over");
  });

  it("marks a count over the limit", () => {
    render(<CharacterCount value="hello" max={3} />);
    expect(screen.getByText("5 of 3 characters")).toHaveAttribute("data-over");
  });

  it("lays out a prefix and a suffix around the control", () => {
    render(
      <TextField aria-label="Price">
        <FieldGroup prefix={<span>$</span>} suffix={<span>USD</span>}>
          <Input />
        </FieldGroup>
      </TextField>,
    );
    const group = screen.getByRole("textbox").parentElement!;
    expect([...group.children].map((child) => child.textContent)).toEqual(["$", "", "USD"]);
  });

  it("ties the label, description and error to the input, and passes axe", async () => {
    const { container } = render(
      <TextField isInvalid isRequired>
        <FieldLabel necessity="required">Email</FieldLabel>
        <FieldGroup>
          <Input />
        </FieldGroup>
        <FieldDescription>Where we write to you</FieldDescription>
        <FieldErrorText>Enter an address</FieldErrorText>
      </TextField>,
    );
    const input = screen.getByRole("textbox");
    expect(input).toHaveAccessibleName(/Email/);
    expect(input).toHaveAccessibleDescription(/Where we write to you.*Enter an address/);
    await expectNoAxeViolations(container);
  });
});
