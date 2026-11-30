import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { CodePanel, type CodeTab } from "./code-panel.tsx";

const TABS: CodeTab[] = [
  { id: "npm", label: "npm", language: "terminal", code: "npm install @analyticstrend/web", caption: "Then restart." },
  { id: "pnpm", label: "pnpm", language: "terminal", code: "pnpm add @analyticstrend/web" },
  { id: "yarn", label: "yarn", code: "yarn add @analyticstrend/web", copyLabel: "Copy yarn" },
];

const CSS = readFileSync(join(import.meta.dirname, "code-panel.css"), "utf8");

function mediaBlock(condition: string): string {
  const start = CSS.indexOf(`@media (${condition}`);
  if (start < 0) throw new Error(`no @media (${condition}`);
  const open = CSS.indexOf("{", start);
  let depth = 0;
  for (let at = open; at < CSS.length; at++) {
    if (CSS[at] === "{") depth++;
    if (CSS[at] === "}" && --depth === 0) return CSS.slice(open + 1, at);
  }
  throw new Error("unbalanced");
}

afterEach(() => vi.restoreAllMocks());

describe("CodePanel", () => {
  it("shows one block with its name in the head and no tabs", () => {
    render(<CodePanel label="Install" tabs={[TABS[0]!]} />);
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByText("npm", { selector: ".dc-code-title" })).toBeInTheDocument();
    expect(screen.getByText("terminal")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("scrolls the code sideways inside a focusable, labelled region", async () => {
    const user = userEvent.setup();
    render(<CodePanel label="Install" tabs={[TABS[0]!]} />);
    const pre = screen.getByRole("region", { name: "Install: npm" });
    expect(pre.tagName).toBe("PRE");
    expect(pre).toHaveAttribute("tabindex", "0");
    expect(pre).toHaveTextContent("npm install @analyticstrend/web");
    await user.tab();
    await user.tab();
    expect(pre).toHaveFocus();
  });

  it("links the caption to the code", () => {
    render(<CodePanel label="Install" tabs={[TABS[0]!]} />);
    const pre = screen.getByRole("region", { name: "Install: npm" });
    const caption = screen.getByText("Then restart.");
    expect(caption.id).not.toBe("");
    expect(pre.getAttribute("aria-describedby")).toBe(caption.id);
  });

  it("is tabs with the code of the selected one, reusing Tabs", async () => {
    const user = userEvent.setup();
    render(<CodePanel label="Install" tabs={TABS} />);
    expect(screen.getByRole("tablist", { name: "Install" })).toHaveClass("dc-tab-list", "dc-code-tab-list");
    expect(screen.getByRole("tab", { name: "npm" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("region", { name: "Install: npm" })).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "pnpm" }));
    expect(screen.getByRole("region", { name: "Install: pnpm" })).toHaveTextContent("pnpm add");
    expect(screen.queryByRole("region", { name: "Install: npm" })).toBeNull();
    expect(screen.queryByText("Then restart.")).toBeNull();
  });

  // A page whose code should be there without script, or found by a search
  // of the page's source, keeps every tab's.
  it("keeps every tab's code in the page with keepAllTabs, only the chosen tab's to use", async () => {
    const user = userEvent.setup();
    const { container } = render(<CodePanel label="Install" tabs={TABS} keepAllTabs />);
    for (const tab of TABS) expect(container.textContent).toContain(tab.code);
    const panels = [...container.querySelectorAll(".dc-tab-panel")];
    expect(panels).toHaveLength(3);
    expect(panels.filter((panel) => panel.hasAttribute("inert"))).toHaveLength(2);
    expect(panels[0]).not.toHaveAttribute("inert");
    await user.click(screen.getByRole("tab", { name: "pnpm" }));
    expect(panels[1]).not.toHaveAttribute("inert");
    expect(panels[0]).toHaveAttribute("inert");
    expect(container.textContent).toContain(TABS[0]!.code);
    await expectNoAxeViolations(container);
  });

  it("moves between tabs with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<CodePanel label="Install" tabs={TABS} />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "pnpm" })).toHaveFocus();
  });

  it("copies the selected tab's code, with its own label, and reports its id", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(() => Promise.resolve());
    const onCopied = vi.fn();
    render(<CodePanel label="Install" tabs={TABS} onCopied={onCopied} />);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await user.click(screen.getByRole("tab", { name: "yarn" }));
    await act(async () => {
      await user.click(screen.getByRole("button", { name: "Copy yarn" }));
    });
    expect(writeText).toHaveBeenCalledWith("yarn add @analyticstrend/web");
    expect(onCopied).toHaveBeenCalledWith("yarn");
  });

  it("shows the error state, and leaves the code in the page to select", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
    render(<CodePanel label="Install" tabs={[TABS[0]!]} />);
    await act(async () => {
      await user.click(screen.getByRole("button"));
    });
    expect(screen.getByRole("button")).toHaveTextContent("Could not copy");
    expect(screen.getByRole("region", { name: "Install: npm" })).toHaveTextContent("npm install");
  });

  it("renders nothing without tabs", () => {
    const { container } = render(<CodePanel label="Install" tabs={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("passes axe, single and with tabs", async () => {
    const one = render(<CodePanel label="Install" tabs={[TABS[0]!]} />);
    await expectNoAxeViolations(one.container);
    one.unmount();
    const many = render(<CodePanel label="Install" tabs={TABS} />);
    await expectNoAxeViolations(many.container);
  });

  it("keeps two panels' ids apart", () => {
    const { container } = render(
      <>
        <CodePanel label="A" tabs={[TABS[0]!]} />
        <CodePanel label="B" tabs={[TABS[0]!]} />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
    expect(within(container).getAllByRole("region")).toHaveLength(2);
  });
});

describe("CodePanel styles", () => {
  it("uses only the code tokens for its colours, and the code font", () => {
    // The caption sits under the panel, on the page, so it reads the page text colour.
    const panelCss = CSS.replace(/\.dc-code-caption\s*\{[^}]*\}/, "");
    const colours = [...panelCss.matchAll(/var\(--dc-color-([a-z0-9-]+)\)/g)].map((match) => match[1]);
    expect(colours.length).toBeGreaterThan(0);
    for (const name of colours) expect(name, name).toMatch(/^code-/);
    expect(CSS).toMatch(/font-family:\s*var\(--dc-font-mono\)/);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });

  it("scrolls the block sideways and lets its text be selected", () => {
    expect(CSS).toMatch(/\.dc-code-pre\s*\{[^}]*overflow-x:\s*auto/);
    expect(CSS).toMatch(/\.dc-code-pre\s*\{[^}]*user-select:\s*text/);
  });

  it("hides the tabs kept in the page but not chosen", () => {
    expect(CSS).toMatch(/\.dc-code-panel \.dc-tab-panel\[inert\]\s*\{[^}]*display:\s*none/);
  });

  it("lets the tab list shrink and scroll inside the head", () => {
    expect(CSS).toMatch(/\.dc-code-head\s*\{[^}]*min-inline-size:\s*0/);
    expect(CSS).toMatch(/\.dc-code-head \.dc-tab-list\s*\{[^}]*min-inline-size:\s*0/);
  });

  it("draws the block, the copy button and its states with CanvasText borders in forced colours", () => {
    const forced = mediaBlock("forced-colors: active");
    expect(forced).toMatch(/\.dc-code-surface[^}]*border[^}]*CanvasText/);
    expect(forced).toMatch(/\.dc-copy-button[^}]*border[^}]*CanvasText/);
    expect(forced).toMatch(/\.dc-copy-button\[data-state="copied"\][^}]*CanvasText/);
    expect(forced).toMatch(/\.dc-copy-button\[data-state="failed"\][^}]*CanvasText/);
  });
});

describe("the tabs on a narrow screen", () => {
  // Each tab's name never wraps, so a tab narrower than its name spills it
  // over its neighbour's. The list scrolls sideways instead: every tab keeps
  // its own width. React Aria draws a tab as a div, not an li, so the rule
  // must name the tab itself.
  it("keeps every tab as wide as its name", () => {
    render(<CodePanel label="Code" tabs={[{ id: "a", label: "Website", code: "x" }, { id: "b", label: "Browser extension", code: "y" }]} />);
    const tab = screen.getAllByRole("tab")[0]!;
    expect(tab.tagName).not.toBe("LI");
    expect(CSS).toMatch(/\.dc-code-panel \.dc-tab\s*\{[^}]*flex:\s*none/);
  });
});
