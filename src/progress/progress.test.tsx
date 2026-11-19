import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { contrastRatio } from "../colour.ts";
import { theme as analyticstrend } from "../../themes/analyticstrend.ts";
import { theme as joy } from "../../themes/joy.ts";
import { theme as tailwind } from "../../themes/tailwind.ts";
import type { ColourToken } from "../tokens.ts";
import { Meter, type MeterTone } from "./meter.tsx";
import { ProgressBar } from "./progress-bar.tsx";

const CSS = readFileSync(join(import.meta.dirname, "progress.css"), "utf8");
const TONES: MeterTone[] = ["accent", "success", "warning", "danger"];

function rule(selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = CSS.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  if (body === undefined) throw new Error(`no rule for ${selector}`);
  return Object.fromEntries(
    body
      .split(";")
      .map((line) => line.split(/:(.*)/s).map((part) => part.trim()))
      .filter(([name]) => name),
  );
}

const tokenOf = (value: string) => value.match(/^var\(--dc-color-([a-z-]+)\)$/)![1] as ColourToken;

describe("Meter", () => {
  it("is a meter with a label and RAC's formatted value text", async () => {
    const { container } = render(<Meter label="Storage" value={30} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuenow", "30");
    expect(meter).toHaveAttribute("aria-valuetext", "30%");
    expect(meter).toHaveClass("dc-meter");
    // One role: "meter progressbar" fails axe 4.13 and later.
    expect(meter).toHaveAttribute("role", "meter");
    expect(meter).toHaveTextContent("30%");
    await expectNoAxeViolations(container);
  });

  it("takes an aria-label instead of a visible label", async () => {
    const { container } = render(<Meter aria-label="Storage" value={30} />);
    expect(screen.getByRole("meter", { name: "Storage" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("formats in the locale and a range of its own", () => {
    render(
      <I18nProvider locale="fr-FR">
        <Meter label="Stockage" value={2500} minValue={0} maxValue={10000} />
      </I18nProvider>,
    );
    expect(screen.getByRole("meter").getAttribute("aria-valuetext")).toMatch(/^25\s%$/);
  });

  it("lets a value label replace the text", () => {
    render(<Meter label="Events" value={2500} maxValue={10000} valueLabel="2,500 of 10,000" />);
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuetext", "2,500 of 10,000");
    expect(screen.getByRole("meter")).toHaveTextContent("2,500 of 10,000");
  });

  it("sizes the fill by the share of the range", () => {
    const { container } = render(<Meter label="Storage" value={25} />);
    expect(container.querySelector<HTMLElement>(".dc-progress-fill")!.style.width).toBe("25%");
  });

  it.each(TONES)("renders tone %s", (tone) => {
    render(<Meter label="Storage" value={30} tone={tone} />);
    expect(screen.getByRole("meter")).toHaveAttribute("data-tone", tone);
  });

  it("places marks outside the meter, evenly on a stepped scale", async () => {
    const { container } = render(
      <Meter
        label="Events"
        value={30}
        maxValue={100}
        scale="stepped"
        marks={[
          { at: 10, label: "10" },
          { at: 50, label: "50", current: true },
          { at: 100, label: "100" },
        ]}
      />,
    );
    const marks = [...container.querySelectorAll<HTMLElement>(".dc-meter-mark")];
    expect(marks.map((mark) => Number.parseFloat(mark.style.getPropertyValue("--mark-at")))).toEqual([
      expect.closeTo(33.33, 1),
      expect.closeTo(66.67, 1),
      100,
    ]);
    expect(screen.getByRole("meter")).not.toContainElement(marks[0]!);
    expect(marks[1]).toHaveAttribute("data-current");
    expect(marks[2]).toHaveAttribute("data-edge", "end");
    await expectNoAxeViolations(container);
  });
});

describe("ProgressBar", () => {
  it("is a determinate progress bar with a label and value text", async () => {
    const { container } = render(<ProgressBar label="Uploading" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuetext", "40%");
    expect(bar).not.toHaveAttribute("data-indeterminate");
    expect(container.querySelector<HTMLElement>(".dc-progress-fill")!.style.width).toBe("40%");
    await expectNoAxeViolations(container);
  });

  it("is indeterminate with no value", async () => {
    const { container } = render(<ProgressBar label="Importing" isIndeterminate />);
    const bar = screen.getByRole("progressbar", { name: "Importing" });
    expect(bar).toHaveAttribute("data-indeterminate");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar).not.toHaveTextContent("%");
    await expectNoAxeViolations(container);
  });

  it("takes an aria-label instead of a visible label", () => {
    render(<ProgressBar aria-label="Importing" isIndeterminate />);
    expect(screen.getByRole("progressbar", { name: "Importing" })).toBeInTheDocument();
  });
});

describe("progress styles", () => {
  it("stops the indeterminate animation under reduced motion and shows a static state", () => {
    const reduced = CSS.slice(CSS.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(reduced).toMatch(/dc-progress/);
    expect(reduced).toMatch(/animation:\s*none/);
    expect(CSS).toMatch(/animation:\s*dc-progress-slide/);
  });

  it("draws the fill and track with a border in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/background:\s*Highlight/);
    expect(forced).toMatch(/CanvasText/);
  });

  it.each(TONES)("keeps the %s fill 3:1 against its track in every theme and mode", (tone) => {
    const track = tokenOf(rule(".dc-progress-track")["background"]!);
    const fill = tokenOf(rule(`.dc-progress[data-tone="${tone}"] .dc-progress-fill`)["background"]!);
    for (const theme of [analyticstrend, joy, tailwind]) {
      for (const mode of ["light", "dark"] as const) {
        expect(
          contrastRatio(theme[mode][fill], theme[mode][track]),
          `${theme.name} ${mode}`,
        ).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(CSS.includes("\n@layer dc.components {")).toBe(true);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});

describe("indeterminate without a false value", () => {
  it("draws a full-width striped fill under reduced motion, from tokens", () => {
    const reduced = CSS.slice(CSS.indexOf("@media (prefers-reduced-motion: reduce)"));
    const block = reduced.slice(0, reduced.indexOf("@media (forced-colors"));
    expect(block).toMatch(/inline-size:\s*100%/);
    expect(block).toMatch(/repeating-linear-gradient\([^;]*var\(--dc-color-accent\)[^;]*var\(--dc-color-neutral-soft\)/s);
  });

  it("draws a dashed CanvasText border across the full track in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\[data-indeterminate\][^{]*\{[^}]*inline-size:\s*100%/s);
    expect(forced).toMatch(/\[data-indeterminate\][^{]*\{[^}]*border[^;]*dashed\s+CanvasText/s);
  });
});
