import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { Activity, Target } from "lucide-react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { FeatureGrid } from "./feature-grid.tsx";

const CSS = readFileSync(join(import.meta.dirname, "feature-grid.css"), "utf8");

const items = [
  { icon: Activity, title: "Events", description: "Every action, counted." },
  { icon: Target, title: "Goals", description: "Say what matters.", href: "/goals" },
  { title: "Reports", description: "Sent each week." },
];

describe("FeatureGrid", () => {
  it("is a list with one item per feature, each titled by a level-three heading", () => {
    render(<FeatureGrid items={items} />);
    const list = screen.getByRole("list");
    expect(within(list).getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Events", "Goals", "Reports"]);
    expect(screen.getByText("Every action, counted.")).toBeInTheDocument();
  });

  it("accepts a heading level", () => {
    render(<FeatureGrid items={items} headingLevel={4} />);
    expect(screen.getAllByRole("heading", { level: 4 })).toHaveLength(3);
  });

  it("makes the title a link only when the item has an href", () => {
    render(<FeatureGrid items={items} />);
    const link = screen.getByRole("link", { name: "Goals" });
    expect(link).toHaveAttribute("href", "/goals");
    expect(link).toHaveClass("dc-link");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3, name: "Goals" })).toContainElement(link);
  });

  it("hides icons from assistive technology", () => {
    const { container } = render(<FeatureGrid items={items} />);
    const icons = container.querySelectorAll("svg");
    expect(icons).toHaveLength(2);
    for (const icon of icons) expect(icon).toHaveAttribute("aria-hidden", "true");
  });

  it("exposes the column count, defaulting to three", () => {
    const { rerender, container } = render(<FeatureGrid items={items} />);
    expect(container.querySelector(".dc-feature-grid")).toHaveAttribute("data-columns", "3");
    for (const columns of [1, 2] as const) {
      rerender(<FeatureGrid items={items} columns={columns} />);
      expect(container.querySelector(".dc-feature-grid")).toHaveAttribute("data-columns", String(columns));
    }
  });

  it("passes axe", async () => {
    const { container } = render(
      <main>
        <FeatureGrid items={items} />
      </main>,
    );
    await expectNoAxeViolations(container);
  });

  it("chooses columns in CSS: one on a phone, the requested number when wide", () => {
    expect(CSS).toMatch(/@media \(max-width: 600px\)[\s\S]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    expect(CSS).toMatch(/@media \(min-width: 960px\)[\s\S]*\[data-columns="3"\]/);
  });

  it("breaks long words and meets the touch target under a coarse pointer", () => {
    expect(CSS).toMatch(/\.dc-feature-title\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(CSS).toMatch(/\.dc-feature-description\s*\{[^}]*overflow-wrap:\s*anywhere/);
    const coarse = CSS.slice(CSS.indexOf("@media (pointer: coarse)"));
    expect(coarse).toMatch(/min-block-size:\s*var\(--dc-touch-target\)/);
  });

  it("keeps each card's edge in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-feature\s*\{[^}]*border-color:\s*CanvasText/);
  });
});
