import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Panel } from "./panel.tsx";

const CSS = readFileSync(join(import.meta.dirname, "panel.css"), "utf8");
const rule = (selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return CSS.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1] ?? "";
};

describe("Panel", () => {
  it("is a region named by its heading, a level-2 heading unless told otherwise", () => {
    render(<Panel heading="Your tokens">Content</Panel>);
    const region = screen.getByRole("region", { name: "Your tokens" });
    expect(region.tagName).toBe("SECTION");
    expect(region).toHaveClass("dc-panel");
    expect(within(region).getByRole("heading", { level: 2, name: "Your tokens" })).toHaveClass("dc-panel-title");
    expect(region).toHaveTextContent("Content");
  });

  it("takes the heading's level", () => {
    render(<Panel heading="Connect a client" headingLevel={3} />);
    expect(screen.getByRole("heading", { level: 3, name: "Connect a client" })).toBeInTheDocument();
  });

  it("can be named another way, by aria-labelledby", () => {
    render(
      <>
        <h2 id="outside">Danger zone</h2>
        <Panel heading="Delete" aria-labelledby="outside" />
      </>,
    );
    expect(screen.getByRole("region", { name: "Danger zone" })).toBeInTheDocument();
  });

  it("puts actions in the head, after the heading", () => {
    const { container } = render(
      <Panel heading="Members" actions={<button type="button">Invite</button>}>
        List
      </Panel>,
    );
    const head = container.querySelector(".dc-panel-head")!;
    expect(within(head as HTMLElement).getByRole("button", { name: "Invite" })).toBeInTheDocument();
    expect(head.lastElementChild).toHaveClass("dc-panel-actions");
    expect(container.querySelector(".dc-panel-body")).toHaveTextContent("List");
  });

  it("puts a description under the heading, in the head, outside the panel's name", () => {
    const { container } = render(
      <Panel heading="Signup" description="Each step counts visitors within 7 days" actions={<button type="button">Download</button>}>
        Steps
      </Panel>,
    );
    const head = container.querySelector(".dc-panel-head") as HTMLElement;
    expect(within(head).getByText("Each step counts visitors within 7 days")).toHaveClass("dc-panel-description");
    expect(screen.getByRole("region", { name: "Signup" })).toBeInTheDocument();
    expect(head.lastElementChild).toHaveClass("dc-panel-actions");
  });

  it("draws no description element without one", () => {
    const { container } = render(<Panel heading="Members" />);
    expect(container.querySelector(".dc-panel-description")).toBeNull();
  });

  it("draws no actions element without actions", () => {
    const { container } = render(<Panel heading="Members" />);
    expect(container.querySelector(".dc-panel-actions")).toBeNull();
  });

  it("pads its content unless flush, for content that draws its own edges", () => {
    const { container, rerender } = render(<Panel heading="Tokens">Content</Panel>);
    expect(container.querySelector(".dc-panel-body")).not.toHaveAttribute("data-flush");
    rerender(
      <Panel heading="Tokens" flush>
        Content
      </Panel>,
    );
    expect(container.querySelector(".dc-panel-body")).toHaveAttribute("data-flush");
  });

  it("sits on the plain surface unless raised", () => {
    const { rerender } = render(<Panel heading="Usage" />);
    expect(screen.getByRole("region")).toHaveAttribute("data-surface", "plain");
    rerender(<Panel heading="Usage" surface="raised" />);
    expect(screen.getByRole("region")).toHaveAttribute("data-surface", "raised");
  });

  it("is neutral unless its tone is danger", () => {
    const { rerender } = render(<Panel heading="Account" />);
    expect(screen.getByRole("region")).toHaveAttribute("data-tone", "neutral");
    rerender(<Panel heading="Delete the account" tone="danger" />);
    expect(screen.getByRole("region")).toHaveAttribute("data-tone", "danger");
  });

  it("passes section props through and keeps its own class", () => {
    render(<Panel heading="Usage" className="usage" data-testid="p" />);
    expect(screen.getByTestId("p")).toHaveClass("dc-panel", "usage");
  });

  it("passes axe, plain, raised, with actions, flush and in danger", async () => {
    const { container } = render(
      <main>
        <Panel heading="Usage">Content</Panel>
        <Panel heading="Plan" surface="raised">
          Free trial
        </Panel>
        <Panel heading="Members" actions={<button type="button">Invite</button>} flush>
          <ul>
            <li>Ana</li>
          </ul>
        </Panel>
        <Panel heading="Delete the account" tone="danger">
          Gone for good
        </Panel>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("Panel styles", () => {
  it("is bordered by a hairline with the panel radius, and draws no shadow", () => {
    expect(rule(".dc-panel")).toMatch(/border:\s*var\(--dc-border-width\) solid var\(--dc-color-border\)/);
    expect(rule(".dc-panel")).toMatch(/border-radius:\s*var\(--dc-radius-panel\)/);
    expect(CSS).not.toMatch(/box-shadow/);
  });

  // It does not clip, so a focus ring at the content's edge is not cut off.
  it("does not clip its content", () => {
    expect(rule(".dc-panel")).not.toMatch(/overflow/);
  });

  it("sets its heading over a hairline inset from the sides, wrapping the actions under it when narrow", () => {
    const head = rule(".dc-panel-head");
    expect(head).toMatch(/margin-inline:\s*var\(--dc-space-5\)/);
    expect(head).toMatch(/border-block-end:\s*var\(--dc-border-width\) solid var\(--dc-color-border\)/);
    expect(head).toMatch(/flex-wrap:\s*wrap/);
    expect(head).not.toMatch(/background/);
  });

  it("writes the heading as a heading, in sentence case, at the body size", () => {
    const title = rule(".dc-panel-title");
    expect(title).toMatch(/font-family:\s*var\(--dc-font-heading\)/);
    expect(title).toMatch(/font-size:\s*var\(--dc-text-md\)/);
    expect(title).toMatch(/color:\s*var\(--dc-color-text\)/);
    expect(title).not.toMatch(/text-transform/);
  });

  // The actions would otherwise squeeze the description into a narrow column.
  it("keeps the actions beside the heading on a phone, the description under both", () => {
    const narrow = CSS.slice(CSS.indexOf("@media (max-width: 600px)"));
    expect(narrow).toMatch(/\.dc-panel-head:has\(> \.dc-panel-heading\)\s*\{[^}]*grid-template-columns:\s*minmax\(0, 1fr\) auto/);
    expect(narrow).toMatch(/\.dc-panel-heading\s*\{[^}]*display:\s*contents/);
    expect(narrow).toMatch(/\.dc-panel-description\s*\{[^}]*grid-column:\s*1 \/ -1/);
    expect(narrow).toMatch(/\.dc-panel-actions\s*\{[^}]*grid-area:\s*1 \/ 2/);
  });

  it("pads the body within the head's inset, and not a flush one", () => {
    expect(rule(".dc-panel-body")).toMatch(/padding:\s*var\(--dc-space-4\) var\(--dc-space-5\) var\(--dc-space-5\)/);
    expect(rule(".dc-panel-body[data-flush]")).toMatch(/padding:\s*0/);
  });

  // A table inside then paints the cells that stay put in the panel's colour.
  it("paints a raised panel by setting the surface on itself, for what it holds", () => {
    expect(rule(".dc-panel")).toMatch(/background:\s*var\(--dc-color-surface\)/);
    expect(rule('.dc-panel[data-surface="raised"]')).toMatch(/--dc-color-surface:\s*var\(--dc-color-surface-raised\)/);
  });

  it("borders a danger panel and writes its heading in the danger colour", () => {
    expect(rule('.dc-panel[data-tone="danger"]')).toMatch(/border-color:\s*var\(--dc-color-danger\)/);
    expect(rule('.dc-panel[data-tone="danger"] .dc-panel-title')).toMatch(/color:\s*var\(--dc-color-danger\)/);
  });
});
