import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { revealInside } from "./reveal.ts";
import { TabLinks } from "./tab-links.tsx";
import { Tab, TabList, TabPanel, Tabs } from "./tabs.tsx";

const CSS = readFileSync(join(import.meta.dirname, "tabs.css"), "utf8");

/** The text inside the first `@media` block whose condition starts with `condition`. */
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

function Example() {
  return (
    <Tabs defaultSelectedKey="overview">
      <TabList aria-label="Reports">
        <Tab id="overview">Overview</Tab>
        <Tab id="pages">Pages</Tab>
        <Tab id="sources" isDisabled>
          Sources
        </Tab>
      </TabList>
      <TabPanel id="overview">Overview panel</TabPanel>
      <TabPanel id="pages">Pages panel</TabPanel>
      <TabPanel id="sources">Sources panel</TabPanel>
    </Tabs>
  );
}

describe("Tabs", () => {
  it("is a tablist whose panel is named by its tab", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "Reports" })).toHaveClass("dc-tab-list");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "Overview" })).toHaveTextContent("Overview panel");
  });

  it("moves between tabs with the arrow keys and skips a disabled one", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.tab();
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Pages" })).toHaveFocus();
    expect(screen.getByRole("tab", { name: "Pages" })).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
  });

  it("selects a tab with the pointer", async () => {
    const user = userEvent.setup();
    render(<Example />);
    await user.click(screen.getByRole("tab", { name: "Pages" }));
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Pages panel");
  });

  it("draws the selection indicator in the selected tab only", async () => {
    const user = userEvent.setup();
    render(<Example />);
    expect(document.querySelectorAll(".dc-tab-indicator")).toHaveLength(1);
    expect(screen.getByRole("tab", { name: "Overview" }).querySelector(".dc-tab-indicator")).not.toBeNull();
    await user.click(screen.getByRole("tab", { name: "Pages" }));
    expect(screen.getByRole("tab", { name: "Pages" }).querySelector(".dc-tab-indicator")).not.toBeNull();
  });

  it("marks the indicator decorative", () => {
    render(<Example />);
    expect(document.querySelector(".dc-tab-indicator")).toHaveAttribute("aria-hidden", "true");
  });

  it("passes axe", async () => {
    const { container } = render(<Example />);
    await expectNoAxeViolations(container);
  });
});

describe("Tabs motion", () => {
  it("moves the indicator with a transition that the motion tokens control", () => {
    expect(CSS).toMatch(/\.dc-tab-indicator\s*\{[^}]*transition:[^;}]*var\(--dc-motion-normal\)/);
  });

  it("switches the transition off under reduced motion, because the shared element reads it from the computed style", () => {
    expect(mediaBlock("prefers-reduced-motion: reduce")).toMatch(/\.dc-tab-indicator[^}]*transition:\s*none/);
  });
});

describe("Tabs on a narrow screen", () => {
  it("scrolls the tab list sideways inside itself and does not wrap", () => {
    const narrow = mediaBlock("max-width: 600px");
    expect(narrow).toMatch(/\.dc-tab-list[^}]*overflow-x:\s*auto/);
    expect(narrow).toMatch(/flex-wrap:\s*nowrap/);
  });

  it("keeps the rest of the page from scrolling sideways", () => {
    expect(CSS).toMatch(/\.dc-tabs,\s*\.dc-tab-links\s*\{[^}]*min-inline-size:\s*0/);
    expect(CSS).toMatch(/\.dc-tabs,\s*\.dc-tab-links\s*\{[^}]*max-inline-size:\s*100%/);
  });

  function overflowing(tabLeft: number) {
    const list = document.createElement("div");
    const tab = document.createElement("div");
    list.append(tab);
    Object.defineProperty(list, "scrollWidth", { value: 600 });
    Object.defineProperty(list, "clientWidth", { value: 200 });
    list.getBoundingClientRect = () => ({ left: 0, right: 200, width: 200 }) as DOMRect;
    tab.getBoundingClientRect = () => ({ left: tabLeft, right: tabLeft + 80, width: 80 }) as DOMRect;
    return { list, tab };
  }

  it("scrolls a tab that is out of view to the middle of its list", () => {
    const { list, tab } = overflowing(400);
    revealInside(list, tab);
    // Centred: 400 - 0 - (200 - 80) / 2 = 340.
    expect(list.scrollLeft).toBe(340);
  });

  it("leaves a tab that is already in view alone", () => {
    const { list, tab } = overflowing(10);
    revealInside(list, tab);
    expect(list.scrollLeft).toBe(0);
  });

  it("leaves a list that does not overflow alone", () => {
    const list = document.createElement("div");
    const tab = document.createElement("div");
    list.append(tab);
    tab.getBoundingClientRect = () => ({ left: 400, right: 480, width: 80 }) as DOMRect;
    revealInside(list, tab);
    expect(list.scrollLeft).toBe(0);
  });
});

describe("Tabs touch targets and forced colours", () => {
  it("reaches the touch target under a coarse pointer", () => {
    expect(mediaBlock("pointer: coarse")).toMatch(/min-block-size:\s*var\(--dc-touch-target\)/);
  });

  it("draws the indicator and the current link with Highlight in forced colours", () => {
    const forced = mediaBlock("forced-colors: active");
    expect(forced).toMatch(/\.dc-tab-indicator[^}]*border-block-end:[^;}]*Highlight/);
    expect(forced).toMatch(/\.dc-tab\[aria-current="page"\][^}]*Highlight/);
    expect(forced).toMatch(/GrayText/);
  });

  it("uses no literal colours", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });
});

describe("TabLinks", () => {
  const items = [
    { href: "/top", label: "Top pages", current: true },
    { href: "/entry", label: "Entry pages", current: false },
  ];

  it("is a navigation of links, not a tablist", () => {
    render(<TabLinks label="Pages" items={items} />);
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeInTheDocument();
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getAllByRole("link")).toHaveLength(2);
  });

  it("marks only the current link", () => {
    render(<TabLinks label="Pages" items={items} />);
    expect(screen.getByRole("link", { name: "Top pages" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Entry pages" })).not.toHaveAttribute("aria-current");
  });

  it("shares the tab look", () => {
    render(<TabLinks label="Pages" items={items} />);
    expect(screen.getByRole("link", { name: "Top pages" })).toHaveClass("dc-tab");
    expect(screen.getByRole("list")).toHaveClass("dc-tab-list");
  });

  it("moves between links with Tab, as any links", async () => {
    const user = userEvent.setup();
    render(<TabLinks label="Pages" items={items} />);
    await user.tab();
    expect(screen.getByRole("link", { name: "Top pages" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Entry pages" })).toHaveFocus();
  });

  it("passes axe", async () => {
    const { container } = render(<TabLinks label="Pages" items={items} />);
    await expectNoAxeViolations(container);
  });
});
