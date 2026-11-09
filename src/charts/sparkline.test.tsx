import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Sparkline } from "./sparkline.tsx";

const CSS = readFileSync(join(import.meta.dirname, "charts.css"), "utf8");

describe("Sparkline", () => {
  it("is decorative without a label", () => {
    const { container } = render(<Sparkline points={[1, 3, 2]} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");
  });

  it("is an image named by its label when it stands alone, and passes axe", async () => {
    const { container } = render(<Sparkline points={[1, 3, 2]} aria-label="Visitors rose over 7 days" />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("role", "img");
    expect(svg).toHaveAttribute("aria-label", "Visitors rose over 7 days");
    expect(svg).not.toHaveAttribute("aria-hidden");
    await expectNoAxeViolations(container);
  });

  it("draws a flat line of zeros without dividing by zero", () => {
    const { container } = render(<Sparkline points={[0, 0, 0]} />);
    const d = container.querySelector("path")?.getAttribute("d") ?? "";
    expect(d).toMatch(/M/);
    expect(d).not.toMatch(/NaN|Infinity/);
  });

  it("marks the latest point, so the line is read by more than its colour", () => {
    const { container } = render(<Sparkline points={[1, 3, 2]} />);
    expect(container.querySelectorAll("circle")).toHaveLength(1);
  });

  it("draws a single point as a dot", () => {
    const { container } = render(<Sparkline points={[4]} />);
    expect(container.querySelectorAll("circle")).toHaveLength(1);
    expect(container.querySelector("path")?.getAttribute("d") ?? "").not.toMatch(/NaN/);
  });

  it("draws nothing with no points", () => {
    const { container } = render(<Sparkline points={[]} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("takes its colour from a chart token, by series", () => {
    const { container } = render(<Sparkline points={[1, 2]} series={2} />);
    expect(container.querySelector("path")?.getAttribute("style")).toContain("var(--dc-color-chart-3)");
  });

  it("is drawn in the system text colour in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-sparkline-line[\s\S]*stroke:\s*CanvasText/);
    expect(CSS).toMatch(/forced-color-adjust:\s*auto/);
  });
});
