import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { CopyButton } from "./copy-button.tsx";

function setClipboard(writeText: ((text: string) => Promise<void>) | undefined) {
  Object.defineProperty(navigator, "clipboard", {
    value: writeText ? { writeText } : undefined,
    configurable: true,
  });
}

beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: false }));
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

// Fake timers stop user-event waiting between steps, so the press is a click event,
// which React Aria reads as a press.
const click = async () => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button"));
  });
};

const press = async (writeText: ((text: string) => Promise<void>) | undefined) => {
  setClipboard(writeText);
  await click();
};

describe("CopyButton", () => {
  it("copies the value, says Copied, announces it politely and goes back after 2 seconds", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const onCopied = vi.fn();
    render(<CopyButton value="npm install" onCopied={onCopied} />);
    expect(screen.getByRole("button")).toHaveTextContent("Copy");
    await press(writeText);
    expect(writeText).toHaveBeenCalledWith("npm install");
    expect(onCopied).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveTextContent("Copied");
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "copied");
    act(() => vi.advanceTimersByTime(1900));
    expect(screen.getByRole("button")).toHaveTextContent("Copied");
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("button")).toHaveTextContent("Copy");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("does not claim success when the clipboard refuses", async () => {
    const onCopied = vi.fn();
    render(<CopyButton value="x" onCopied={onCopied} />);
    await press(() => Promise.reject(new Error("denied")));
    expect(onCopied).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveTextContent("Could not copy");
    expect(screen.getByRole("button")).toHaveAttribute("data-state", "failed");
    expect(screen.queryByText("Copied")).toBeNull();
  });

  it("keeps the failure for about 5 seconds and announces it at once, as an alert", async () => {
    render(<CopyButton value="x" />);
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    await press(() => Promise.reject(new Error("denied")));
    expect(screen.getByRole("alert")).toHaveTextContent("Could not copy");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(2100));
    expect(screen.getByRole("button")).toHaveTextContent("Could not copy");
    act(() => vi.advanceTimersByTime(2800));
    expect(screen.getByRole("button")).toHaveTextContent("Could not copy");
    act(() => vi.advanceTimersByTime(200));
    expect(screen.getByRole("button")).toHaveTextContent("Copy");
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it("keeps the success announcement polite, and out of the alert", async () => {
    render(<CopyButton value="x" />);
    await press(() => Promise.resolve());
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it.each([["{Enter}"], [" "]])("copies when %j is pressed on the focused button", async (key) => {
    const writeText = vi.fn(() => Promise.resolve());
    // Testing Library waits for a turn of the clock after each user-event step, and
    // only moves a fake clock on when it finds Jest; this gives it the same hook.
    vi.stubGlobal("jest", { advanceTimersByTime: vi.advanceTimersByTime });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    // user-event installs a clipboard of its own, so ours goes in after it.
    setClipboard(writeText);
    render(<CopyButton value="npm install" />);
    await user.tab();
    expect(screen.getByRole("button")).toHaveFocus();
    await user.keyboard(key);
    expect(writeText).toHaveBeenCalledWith("npm install");
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copied");
  });

  it("shows the error state when there is no clipboard", async () => {
    render(<CopyButton value="x" />);
    await press(undefined);
    expect(screen.getByRole("button")).toHaveTextContent("Could not copy");
  });

  it("restarts the timer when pressed again", async () => {
    render(<CopyButton value="x" />);
    const writeText = vi.fn(() => Promise.resolve());
    await press(writeText);
    act(() => vi.advanceTimersByTime(1500));
    await press(writeText);
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole("button")).toHaveTextContent("Copied");
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole("button")).toHaveTextContent("Copy");
  });

  it("clears its timer on unmount", async () => {
    const { unmount } = render(<CopyButton value="x" />);
    await press(() => Promise.resolve());
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starts no timer if unmounted while the copy is pending", async () => {
    let resolve!: () => void;
    const { unmount } = render(<CopyButton value="x" />);
    setClipboard(() => new Promise<void>((r) => (resolve = r)));
    await click();
    unmount();
    await act(async () => resolve());
    expect(vi.getTimerCount()).toBe(0);
  });

  it("takes its words from the locale and from props", async () => {
    const { unmount } = render(
      <I18nProvider locale="fr">
        <CopyButton value="x" />
      </I18nProvider>,
    );
    expect(screen.getByRole("button")).toHaveTextContent("Copier");
    await press(() => Promise.resolve());
    expect(screen.getByRole("button")).toHaveTextContent("Copié");
    unmount();
    render(<CopyButton value="x" label="Copy the command" />);
    expect(screen.getByRole("button")).toHaveTextContent("Copy the command");
  });

  it("is an outlined neutral small button by default and takes the look props", () => {
    const { rerender } = render(<CopyButton value="x" />);
    const button = screen.getByRole("button");
    expect(button).toHaveClass("dc-button", "dc-copy-button");
    expect(button).toHaveAttribute("data-variant", "outlined");
    expect(button).toHaveAttribute("data-tone", "neutral");
    expect(button).toHaveAttribute("data-size", "sm");
    rerender(<CopyButton value="x" variant="soft" tone="accent" size="lg" />);
    expect(button).toHaveAttribute("data-variant", "soft");
    expect(button).toHaveAttribute("data-tone", "accent");
    expect(button).toHaveAttribute("data-size", "lg");
  });

  it("passes axe", async () => {
    vi.useRealTimers();
    const { container } = render(<CopyButton value="x" />);
    await expectNoAxeViolations(container);
  });
});
