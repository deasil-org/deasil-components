import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Badge, type BadgeTone, type BadgeVariant } from "./badge.tsx";

const TONES: BadgeTone[] = ["accent", "neutral", "danger", "success", "warning"];
const VARIANTS: BadgeVariant[] = ["solid", "soft"];
const PAIRS = VARIANTS.flatMap((variant) => TONES.map((tone) => [variant, tone] as const));
const BADGE_CSS = readFileSync(join(import.meta.dirname, "badge.css"), "utf8");

function declarations(source: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = source.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  if (body === undefined) throw new Error(`no rule for ${selector}`);
  return Object.fromEntries(
    body
      .split(";")
      .map((line) => line.split(/:(.*)/s).map((part) => part.trim()))
      .filter(([name]) => name),
  );
}

describe("Badge", () => {
  it("is plain text, soft neutral by default, with no role", async () => {
    const { container } = render(<Badge>Over the plan</Badge>);
    const badge = screen.getByText("Over the plan");
    expect(badge).toHaveClass("dc-badge");
    expect(badge).toHaveAttribute("data-variant", "soft");
    expect(badge).toHaveAttribute("data-tone", "neutral");
    expect(badge).not.toHaveAttribute("role");
    expect(badge).not.toHaveAttribute("tabindex");
    await expectNoAxeViolations(container);
  });

  it.each(PAIRS)("renders variant %s tone %s", (variant, tone) => {
    render(
      <Badge variant={variant} tone={tone}>
        Label
      </Badge>,
    );
    expect(screen.getByText("Label")).toHaveAttribute("data-variant", variant);
    expect(screen.getByText("Label")).toHaveAttribute("data-tone", tone);
  });

  it.each(PAIRS)("%s %s uses the asserted token pair", (variant, tone) => {
    const rule = declarations(BADGE_CSS, `.dc-badge[data-variant="${variant}"][data-tone="${tone}"]`);
    if (variant === "solid") {
      expect(rule["background"]).toBe(`var(--dc-color-${tone})`);
      expect(rule["color"]).toBe(`var(--dc-color-on-${tone})`);
    } else {
      expect(rule["background"]).toBe(`var(--dc-color-${tone}-soft)`);
      expect(rule["color"]).toBe(`var(--dc-color-on-${tone}-soft)`);
    }
  });

  it("gives a badge a border that survives forced colours", () => {
    const forced = BADGE_CSS.slice(BADGE_CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/CanvasText/);
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(BADGE_CSS.trimStart().startsWith("@layer dc.components {")).toBe(true);
    expect(BADGE_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});
