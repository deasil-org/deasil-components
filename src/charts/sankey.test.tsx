import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Sankey } from "./sankey.tsx";
import type { Flow, FlowColumn } from "./sankey-layout.ts";

const CSS = readFileSync(join(import.meta.dirname, "flow.css"), "utf8");
const DOC = readFileSync(join(import.meta.dirname, "../../docs/components/sankey.md"), "utf8");

// The flow in both views: steps named with their share of the start, drop-off
// and other that are not links, a chosen path that stays solid while the rest
// fades, and the arrow keys.

function column(index: number, steps: [string, number, boolean?][], other = 0, ended = 0): FlowColumn {
  return {
    index,
    total: steps.reduce((sum, [, value]) => sum + value, 0) + other,
    steps: steps.map(([step, value, chosen]) => ({ step, value, chosen: chosen ?? false })),
    other,
    ended,
  };
}

const LONG = "/recipes/" + "a".repeat(190);
const FLOW: Flow = {
  total: 100,
  columns: [
    column(1, [["/", 100]], 0, 20),
    column(2, [["/pricing", 50, true], [LONG, 20]], 10, 0),
    column(3, [["signup", 30]]),
  ],
  moves: [
    { from: { column: 1, step: "/" }, to: { column: 2, step: "/pricing" }, value: 50 },
    { from: { column: 1, step: "/" }, to: { column: 2, step: LONG }, value: 20 },
    { from: { column: 2, step: "/pricing" }, to: { column: 3, step: "signup" }, value: 30 },
  ],
};
const href = (column: number, step: string) => `/steps?c=${column}&s=${encodeURIComponent(step)}`;
const draw = (ui: ReactElement, locale = "en") => render(<I18nProvider locale={locale}>{ui}</I18nProvider>);
const flow = (view: "bars" | "cards" = "bars", given: Flow = FLOW, extra: Partial<Parameters<typeof Sankey>[0]> = {}) =>
  draw(<Sankey title="Paths" flow={given} view={view} nodeHref={href} {...extra} />);

describe.each(["bars", "cards"] as const)("Sankey (%s)", (view) => {
  it("names every step with its value and share of the start, each a link that selects it", () => {
    flow(view);
    const pricing = screen.getByRole("link", { name: "/pricing: 50, 50% of the start" });
    expect(pricing).toHaveAttribute("href", "/steps?c=2&s=%2Fpricing");
    expect(pricing).toHaveAttribute("aria-current", "true");
    expect(document.body.textContent).toContain(view === "cards" ? "50% of start" : "50%");
  });

  it("writes values with formatValue", () => {
    flow(view, FLOW, { formatValue: (value) => `${value} visits` });
    expect(screen.getByRole("link", { name: "/pricing: 50 visits, 50% of the start" })).toBeInTheDocument();
  });

  it("shows drop-off and other without making them links", () => {
    flow(view);
    expect(document.body.textContent).toContain("Drop-off");
    expect(document.body.textContent).toContain("Other");
    expect(screen.queryByRole("link", { name: /^Drop-off/ })).toBeNull();
    expect(screen.queryByRole("link", { name: /^Other/ })).toBeNull();
  });

  // What a bundled band holds is the product's to say: it comes in through `explain`.
  it("describes other and drop-off from explain, and says nothing when there is none", () => {
    const { unmount } = flow(view);
    expect(document.querySelector("desc")).toBeNull();
    unmount();
    const explain = vi.fn((node: { kind: string }) => (node.kind === "other" ? "The smaller steps." : node.kind === "drop" ? "Ended at the step before." : undefined));
    flow(view, FLOW, { explain });
    const other = screen.getByRole("img", { name: "Other: 10, 10% of the start" });
    expect(other.querySelector("desc")?.textContent).toBe("The smaller steps.");
    expect(screen.getByRole("img", { name: "Drop-off: 20, 20% of the start" }).querySelector("desc")?.textContent).toBe("Ended at the step before.");
    expect(screen.getByRole("link", { name: /^\/pricing/ }).querySelector("desc")).toBeNull();
  });

  it("calls the bundle with no earlier step by that name when read backward", () => {
    flow(view, { ...FLOW, columns: [column(1, [["/", 80]]), column(2, [["/pricing", 100]], 0, 20)] }, { direction: "backward" });
    expect(screen.getByRole("img", { name: "No earlier step: 20, 20% of the start" })).toBeInTheDocument();
  });

  it("hatches other with a pattern the page defines, with an id safe in url()", () => {
    flow(view);
    const shape = screen.getByRole("img", { name: /^Other/ }).querySelector("rect")!;
    const id = /url\(#([^)]+)\)/.exec(shape.getAttribute("fill") ?? "")?.[1];
    expect(id).toMatch(/^[A-Za-z][\w-]*$/);
    expect(document.getElementById(id!)?.tagName.toLowerCase()).toBe("pattern");
  });

  it("gives each step's share of the previous step in its tooltip", () => {
    flow(view);
    expect(screen.getByRole("link", { name: /^\/pricing/ }).querySelector("title")!.textContent).toBe(
      "/pricing: 50, 50% of the start, 50% of the previous step",
    );
  });

  it("cuts a long name short on the chart, keeping it whole in its name", () => {
    flow(view);
    expect(screen.getByRole("link", { name: new RegExp(`^${LONG}: 20, 20% of the start`) })).toBeTruthy();
    expect([...document.querySelectorAll("text")].some((text) => text.textContent!.includes("…"))).toBe(true);
  });

  it("keeps the chosen path solid and fades the rest", () => {
    flow(view);
    expect(document.querySelectorAll("[data-faded]").length).toBeGreaterThan(0);
    expect(document.querySelector("path[data-lit]")).toBeTruthy();
  });

  it("previews a path while a step is pointed at", () => {
    const none = { ...FLOW, columns: FLOW.columns.map((each) => ({ ...each, steps: each.steps.map((node) => ({ ...node, chosen: false })) })) };
    flow(view, none);
    expect(document.querySelectorAll("[data-faded]")).toHaveLength(0);
    fireEvent.pointerEnter(screen.getByRole("link", { name: /^signup/ }));
    expect(document.querySelectorAll("[data-faded]").length).toBeGreaterThan(0);
  });

  it("moves focus between steps with the arrow keys", () => {
    flow(view);
    const root = screen.getByRole("link", { name: /^\/:/ });
    root.focus();
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("link", { name: /^\/pricing/ }));
  });

  it("has no accessibility violations", async () => {
    const { container } = flow(view);
    await expectNoAxeViolations(container);
  });
});

describe("Sankey", () => {
  it("is written in the page's language", () => {
    draw(<Sankey title="Pfade" flow={FLOW} nodeHref={href} />, "de");
    expect(screen.getByRole("link", { name: /^\/pricing: 50, 50\s%\sdes Starts$/ })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /^Andere: 10, 10\s%\sdes Starts$/ })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Pfade, Diagramm" })).toBeInTheDocument();
  });

  it("scrolls sideways inside a labelled region a keyboard can reach, never pushing the page", () => {
    flow("bars");
    const region = screen.getByRole("region", { name: "Paths, diagram" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("dc-flow-scroll");
    expect(region.querySelector("svg")).not.toBeNull();
    expect(CSS).toMatch(/\.dc-flow-scroll[^{]*\{[^}]*overflow-x: auto/);
    expect(CSS).toMatch(/\.dc-flow-scroll[^{]*\{[^}]*max-inline-size: 100%/);
    expect(CSS).toMatch(/\.dc-flow-scroll:focus-visible[^{]*\{[^}]*outline: var\(--dc-focus-ring-width\) solid var\(--dc-color-focus\)/);
    // The drawing keeps a readable width instead of shrinking to nothing.
    expect(CSS).toMatch(/\.dc-flow svg[^{]*\{[^}]*min-inline-size: \d+px/);
  });

  it("works without nodeHref: the steps are named but are not links", () => {
    draw(<Sankey title="Paths" flow={FLOW} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByRole("img", { name: "/pricing: 50, 50% of the start" })).toBeInTheDocument();
  });

  it("offers every step in a table, with its column, value and share", async () => {
    flow("bars");
    await userEvent.click(screen.getByRole("button", { name: "Show Paths as a table" }));
    expect(screen.queryByRole("region", { name: "Paths, diagram" })).toBeNull();
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("columnheader").map((cell) => cell.textContent)).toEqual(["Column", "Step", "Paths", "Share"]);
    const row = within(table).getByRole("row", { name: /\/pricing/ });
    expect(within(row).getAllByRole("cell").map((cell) => cell.textContent)).toEqual(["2", "50", "50%"]);
    expect(within(row).getByRole("rowheader").textContent).toBe("/pricing");
    expect(within(table).getAllByRole("row")).toHaveLength(1 + 6);
  });

  it("draws an empty flow as no data", () => {
    draw(<Sankey title="Paths" flow={{ total: 0, columns: [], moves: [] }} nodeHref={href} />);
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("shows the other states of the frame", () => {
    draw(<Sankey title="Paths" flow={FLOW} status="loading" />);
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("underlines step names at rest, quietly, so colour is never the only cue", () => {
    expect(CSS).toMatch(/\.dc-flow a \.dc-flow-name[^{]*\{[^}]*text-decoration-line: underline/);
    expect(CSS).toMatch(/\.dc-flow a \.dc-flow-name[^{]*\{[^}]*text-decoration-color: var\(--dc-color-border-strong\)/);
  });

  it("draws every node and band with an edge in system colours when colours are forced", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-flow-band[^{]*\{[^}]*stroke: CanvasText/);
    expect(forced).toMatch(/\.dc-flow-bar[^{]*\{[^}]*stroke: CanvasText/);
    expect(forced).toMatch(/\.dc-flow-card[^{]*\{[^}]*stroke: CanvasText/);
    expect(forced).toMatch(/\.dc-flow-name[^{]*\{[^}]*fill: CanvasText/);
    expect(forced).toMatch(/\[data-chosen\][^{]*\{[^}]*stroke: Highlight/);
    expect(forced).toMatch(/:focus-visible[^{]*\{[^}]*stroke: Highlight/);
  });

  it("carries each step link into the table, underlined at rest", async () => {
    flow("bars");
    await userEvent.click(screen.getByRole("button", { name: "Show Paths as a table" }));
    const link = within(screen.getByRole("table")).getByRole("link", { name: "/pricing" });
    expect(link).toHaveAttribute("href", "/steps?c=2&s=%2Fpricing");
    expect(link).toHaveClass("dc-flow-table-link");
    // Other and drop-off are not links, here either.
    expect(within(screen.getByRole("table")).queryByRole("link", { name: "Other" })).toBeNull();
    expect(CSS).toMatch(/\.dc-flow-table-link[^{]*\{[^}]*text-decoration-line: underline/);
    expect(CSS).toMatch(/\.dc-flow-table-link[^{]*\{[^}]*text-decoration-color: var\(--dc-color-border-strong\)/);
  });

  it("makes table links at least a touch target tall, and draws the svg at 1:1, on a coarse pointer", () => {
    const coarse = CSS.slice(CSS.indexOf("@media (pointer: coarse)"));
    expect(coarse).toMatch(/\.dc-flow-table-link[^{]*\{[^}]*min-block-size: var\(--dc-touch-target\)/);
    expect(coarse).toMatch(/\.dc-flow svg[^{]*\{[^}]*min-inline-size: 976px/);
  });

  it("tells a focused step from a chosen one under forced colours, and shows both on a focused chosen step", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\[data-chosen\][^{]*\{[^}]*stroke-width: 3/);
    expect(forced).toMatch(/a:focus-visible \.dc-flow-card,[^{]*a:focus-visible \.dc-flow-label[^{]*\{[^}]*stroke-width: 5/);
    expect(forced).toMatch(/a:focus-visible \.dc-flow-card\[data-chosen\][^{]*\{[^}]*stroke-dasharray/);
  });

  it("keeps the hatch on other under forced colours, drawn with CanvasText lines", () => {
    const forced = CSS.slice(CSS.lastIndexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-flow-bar:not\(\.dc-flow-hatched\)/);
    expect(forced).toMatch(/\.dc-flow-hatch-line[^{]*\{[^}]*stroke: CanvasText/);
  });

  it("documents the table links, the dense drawing and a null column total", () => {
    expect(DOC).toMatch(/links in the drawing are dense/i);
    expect(DOC).toMatch(/table is the touch and keyboard path/i);
    expect(DOC).toMatch(/total.*can be .null./i);
  });
});
