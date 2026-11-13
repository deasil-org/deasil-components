import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Disclosure, DisclosureGroup } from "./disclosure.tsx";

const CSS = readFileSync(join(import.meta.dirname, "disclosure.css"), "utf8");

describe("Disclosure", () => {
  it("is a button that shows and hides its panel", async () => {
    const user = userEvent.setup();
    render(<Disclosure title="What is stored?">Nothing personal.</Disclosure>);
    const trigger = screen.getByRole("button", { name: "What is stored?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Nothing personal.")).toBeVisible();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("toggles with Enter and Space", async () => {
    const user = userEvent.setup();
    render(<Disclosure title="Details">Body</Disclosure>);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Details" })).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "Details" })).toHaveAttribute("aria-expanded", "false");
  });

  it("starts open with defaultExpanded and reports changes", async () => {
    const user = userEvent.setup();
    const seen: boolean[] = [];
    render(
      <Disclosure title="Details" defaultExpanded onExpandedChange={(open) => seen.push(open)}>
        Body
      </Disclosure>,
    );
    expect(screen.getByRole("button", { name: "Details" })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(seen).toEqual([false]);
  });

  it("puts the trigger in a heading of the level asked for, h3 by default", () => {
    const { rerender } = render(<Disclosure title="Details">Body</Disclosure>);
    expect(screen.getByRole("heading", { level: 3, name: "Details" })).toBeInTheDocument();
    rerender(
      <Disclosure title="Details" headingLevel={2}>
        Body
      </Disclosure>,
    );
    expect(screen.getByRole("heading", { level: 2, name: "Details" })).toBeInTheDocument();
  });

  it("does not respond when disabled", async () => {
    const user = userEvent.setup();
    render(
      <Disclosure title="Details" isDisabled>
        Body
      </Disclosure>,
    );
    await user.click(screen.getByRole("button", { name: "Details" }));
    expect(screen.getByRole("button", { name: "Details" })).toHaveAttribute("aria-expanded", "false");
  });

  it("hides the chevron from assistive technology", () => {
    const { container } = render(<Disclosure title="Details">Body</Disclosure>);
    expect(container.querySelector(".dc-disclosure-icon")).toHaveAttribute("aria-hidden", "true");
  });

  it("marks the expanded state on the root, for the chevron to follow", async () => {
    const user = userEvent.setup();
    const { container } = render(<Disclosure title="Details">Body</Disclosure>);
    const root = container.querySelector(".dc-disclosure")!;
    expect(root).not.toHaveAttribute("data-expanded");
    await user.click(screen.getByRole("button"));
    expect(root).toHaveAttribute("data-expanded", "true");
  });

  it("passes axe, closed and open", async () => {
    const { container } = render(
      <>
        <Disclosure title="Closed">Body</Disclosure>
        <Disclosure title="Open" defaultExpanded>
          Body
        </Disclosure>
      </>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("DisclosureGroup", () => {
  function Group({ allowsMultipleExpanded }: { allowsMultipleExpanded?: boolean }) {
    return (
      <DisclosureGroup allowsMultipleExpanded={allowsMultipleExpanded}>
        <Disclosure id="a" title="First">
          One
        </Disclosure>
        <Disclosure id="b" title="Second">
          Two
        </Disclosure>
      </DisclosureGroup>
    );
  }

  it("keeps one open at a time by default", async () => {
    const user = userEvent.setup();
    render(<Group />);
    await user.click(screen.getByRole("button", { name: "First" }));
    await user.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByRole("button", { name: "First" })).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByRole("button", { name: "Second" })).toHaveAttribute("aria-expanded", "true");
  });

  it("lets several stay open with allowsMultipleExpanded", async () => {
    const user = userEvent.setup();
    render(<Group allowsMultipleExpanded />);
    await user.click(screen.getByRole("button", { name: "First" }));
    await user.click(screen.getByRole("button", { name: "Second" }));
    expect(screen.getByRole("button", { name: "First" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Second" })).toHaveAttribute("aria-expanded", "true");
  });

  it("moves between triggers with Tab", async () => {
    const user = userEvent.setup();
    render(<Group />);
    await user.tab();
    expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Second" })).toHaveFocus();
  });

  it("passes axe", async () => {
    const { container } = render(<Group allowsMultipleExpanded />);
    await expectNoAxeViolations(container);
  });
});

describe("Disclosure CSS", () => {
  it("lines the content up with the title, past the chevron and its gap", () => {
    const root = CSS.match(/\.dc-disclosure\s*\{([^}]*)\}/)?.[1] ?? "";
    const trigger = CSS.match(/\.dc-disclosure-trigger\s*\{([^}]*)\}/)?.[1] ?? "";
    const content = CSS.match(/\.dc-disclosure-content\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(root).toMatch(/--disclosure-icon-size:\s*16px/);
    expect(trigger).toMatch(/gap:\s*var\(--dc-space-3\)/);
    expect(trigger).toMatch(/padding:\s*var\(--dc-space-2\) var\(--dc-space-1\)/);
    expect(content).toMatch(
      /padding-inline-start:\s*calc\(var\(--dc-space-1\) \+ var\(--disclosure-icon-size\) \+ var\(--dc-space-3\)\)/,
    );
  });

  it("shows the expanded state by rotating the chevron, not by colour", () => {
    expect(CSS).toMatch(/\.dc-disclosure\[data-expanded\][^{]*\.dc-disclosure-icon\s*\{[^}]*rotate/);
    expect(CSS).not.toMatch(/\[data-expanded\][^{]*\{[^}]*color:/);
  });

  it("points the collapsed chevron the other way in right-to-left text", () => {
    expect(CSS).toMatch(/\.dc-disclosure-icon:dir\(rtl\)\s*\{[^}]*rotate/);
  });

  it("stops animating the panel height and the chevron under reduced motion", () => {
    const block = CSS.slice(CSS.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(block).toMatch(/\.dc-disclosure-panel[^}]*transition:\s*none/);
    expect(block).toMatch(/\.dc-disclosure-icon[^}]*transition:\s*none/);
  });

  it("reaches the touch target under a coarse pointer", () => {
    const block = CSS.slice(CSS.indexOf("@media (pointer: coarse)"));
    expect(block).toMatch(/\.dc-disclosure-trigger[^}]*min-block-size:\s*var\(--dc-touch-target\)/);
  });

  it("draws the focus ring with an outline and greys a disabled trigger in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/outline-color:\s*Highlight/);
    expect(forced).toMatch(/GrayText/);
  });

  it("uses no literal colours", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });
});
