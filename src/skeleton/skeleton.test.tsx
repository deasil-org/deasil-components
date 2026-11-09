import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Skeleton } from "./skeleton.tsx";

const CSS = readFileSync(join(import.meta.dirname, "skeleton.css"), "utf8");

describe("Skeleton", () => {
  it("is hidden from assistive technology and passes axe", async () => {
    const { container } = render(<Skeleton />);
    const root = container.firstElementChild!;
    expect(root).toHaveClass("dc-skeleton");
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).not.toHaveAttribute("role");
    expect(root.textContent).toBe("");
    await expectNoAxeViolations(container);
  });

  it("draws a title, a block and lines", () => {
    const { container } = render(<Skeleton lines={4} height="80px" />);
    const bars = [...container.querySelectorAll<HTMLElement>(".dc-skeleton-bar")];
    expect(bars.map((bar) => bar.dataset["shape"])).toEqual(["title", "block", "line", "line"]);
    expect(bars[1]!.style.height).toBe("80px");
  });

  it("stops the shimmer under reduced motion", () => {
    const reduced = CSS.slice(CSS.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toMatch(/animation:\s*none/);
    expect(CSS).toMatch(/animation:\s*dc-skeleton-shimmer/);
  });

  it("is drawn with a border in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/GrayText/);
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(CSS.trimStart().startsWith("@layer dc.components {")).toBe(true);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});
