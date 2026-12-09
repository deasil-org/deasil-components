import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { contrastRatio } from "../colour.ts";
import { theme as analyticstrend } from "../../themes/analyticstrend.ts";
import { theme as joy } from "../../themes/joy.ts";
import { theme as tailwind } from "../../themes/tailwind.ts";
import type { ColourToken } from "../tokens.ts";
import { Slider } from "./slider.tsx";

const CSS = readFileSync(join(import.meta.dirname, "slider.css"), "utf8");
const PERCENT: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 0 };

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

const tokenOf = (value: string) => value.match(/var\(--dc-color-([a-z-]+)\)/)![1] as ColourToken;
const THEMES = [analyticstrend, joy, tailwind];

describe("Slider", () => {
  it("is a slider named by its visible label, with the figure beside the label", async () => {
    const { container } = render(<Slider label="Volume" defaultValue={30} />);
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(slider).toHaveValue("30");
    expect(slider).toHaveAttribute("aria-valuetext", "30");
    const head = container.querySelector(".dc-slider-head")!;
    expect(head).toHaveTextContent("Volume");
    expect(head.querySelector(".dc-slider-output")).toHaveTextContent("30");
    await expectNoAxeViolations(container);
  });

  it("takes an aria-label instead, and then shows the figure after the track", async () => {
    const { container } = render(<Slider aria-label="Volume" defaultValue={30} />);
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
    expect(container.querySelector(".dc-slider-head")).toBeNull();
    const track = container.querySelector(".dc-slider-track")!;
    expect(track.nextElementSibling).toHaveClass("dc-slider-output");
    await expectNoAxeViolations(container);
  });

  it("can hide the figure", () => {
    const { container } = render(<Slider label="Volume" defaultValue={30} showValue={false} />);
    expect(container.querySelector(".dc-slider-output")).toBeNull();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "30");
  });

  it("formats in the locale with React Aria's format options", () => {
    const { container } = render(
      <I18nProvider locale="fr-FR">
        <Slider label="Volume" minValue={0} maxValue={1} step={0.01} defaultValue={0.25} formatOptions={PERCENT} />
      </I18nProvider>,
    );
    expect(screen.getByRole("slider").getAttribute("aria-valuetext")).toMatch(/^25\s%$/);
    expect(container.querySelector(".dc-slider-output")!.textContent).toMatch(/^25\s%$/);
  });

  it("sizes the fill by the share of the range", () => {
    const { container } = render(<Slider label="Volume" minValue={0} maxValue={1} step={0.01} defaultValue={0.25} />);
    expect(container.querySelector<HTMLElement>(".dc-slider-fill")!.style.inlineSize).toBe("25%");
  });

  it("fills from the side the thumb starts on, in the locale's direction", () => {
    const fill = (locale: string) => {
      const { container, unmount } = render(
        <I18nProvider locale={locale}>
          <Slider label="Volume" defaultValue={25} />
        </I18nProvider>,
      );
      const style = container.querySelector<HTMLElement>(".dc-slider-fill")!.style;
      const sides = { left: style.left, right: style.right };
      unmount();
      return sides;
    };
    // React Aria places the thumb from the left in either direction, so the
    // fill is anchored the same way rather than by the page's own direction.
    expect(fill("en-US")).toEqual({ left: "0px", right: "" });
    expect(fill("ar-EG")).toEqual({ left: "", right: "0px" });
  });

  it("stands upright, filling from the bottom", () => {
    const { container } = render(<Slider label="Volume" orientation="vertical" defaultValue={40} />);
    expect(container.querySelector(".dc-slider")).toHaveAttribute("data-orientation", "vertical");
    expect(screen.getByRole("slider")).toHaveAttribute("aria-orientation", "vertical");
    expect(container.querySelector<HTMLElement>(".dc-slider-fill")!.style.blockSize).toBe("40%");
  });

  it("moves by a step on the keyboard and reports the change and its end", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    render(<Slider label="Volume" defaultValue={30} step={5} onChange={onChange} onChangeEnd={onChangeEnd} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowRight}");
    expect(onChange).toHaveBeenLastCalledWith(35);
    expect(onChangeEnd).toHaveBeenLastCalledWith(35);
    expect(screen.getByRole("slider")).toHaveValue("35");
  });

  it("follows a controlled value", () => {
    const { container, rerender } = render(<Slider aria-label="Volume" value={10} />);
    rerender(<Slider aria-label="Volume" value={70} />);
    expect(screen.getByRole("slider")).toHaveValue("70");
    expect(container.querySelector<HTMLElement>(".dc-slider-fill")!.style.inlineSize).toBe("70%");
  });

  it("is disabled", async () => {
    const onChange = vi.fn();
    const { container } = render(<Slider label="Volume" defaultValue={30} isDisabled onChange={onChange} />);
    const slider = screen.getByRole("slider");
    expect(slider).toBeDisabled();
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelector(".dc-slider")).toHaveAttribute("data-disabled");
    await expectNoAxeViolations(container);
  });

  it("adds a class name to its own", () => {
    const { container } = render(<Slider aria-label="Volume" className="fader" />);
    expect(container.firstElementChild).toHaveClass("dc-slider", "fader");
  });
});

describe("slider styles", () => {
  it("keeps the fill 3:1 against the groove in every theme and mode", () => {
    const groove = tokenOf(rule(".dc-slider-track::before")["background"]!);
    const fill = tokenOf(rule(".dc-slider-fill")["background"]!);
    for (const theme of THEMES) {
      for (const mode of ["light", "dark"] as const) {
        expect(contrastRatio(theme[mode][fill], theme[mode][groove]), `${theme.name} ${mode}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("keeps the thumb's edge 3:1 against the surfaces it sits on", () => {
    const edge = tokenOf(rule(".dc-slider-thumb")["border"]!);
    for (const theme of THEMES) {
      for (const mode of ["light", "dark"] as const) {
        for (const surface of ["surface", "surface-raised"] as const) {
          expect(
            contrastRatio(theme[mode][edge], theme[mode][surface]),
            `${theme.name} ${mode} on ${surface}`,
          ).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });

  it("shows keyboard focus on the thumb", () => {
    expect(rule(".dc-slider-thumb[data-focus-visible]")["outline"]).toMatch(/var\(--dc-color-focus\)/);
  });

  it("gives a coarse pointer a full touch target", () => {
    const coarse = CSS.slice(CSS.indexOf("@media (pointer: coarse)"));
    expect(coarse).toMatch(/var\(--dc-touch-target\)/);
  });

  it("draws the groove, the fill and the thumb in system colours when colours are forced", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-slider-track::before\s*\{[^}]*border:[^;]*CanvasText/s);
    expect(forced).toMatch(/\.dc-slider-fill\s*\{[^}]*background:\s*Highlight/s);
    // The dragged thumb too, or its accent-soft fill would win over ButtonFace.
    expect(forced).toMatch(/\.dc-slider-thumb,\s*\.dc-slider-thumb\[data-dragging\]\s*\{[^}]*border:[^;]*ButtonText/s);
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(CSS.includes("\n@layer dc.components {")).toBe(true);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});
