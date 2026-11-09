import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CalendarDate } from "@internationalized/date";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Form } from "../form/index.ts";
import { DateRangePicker, type DateRange } from "./date-range-picker.tsx";

/** A matchMedia that answers every query with `matches`. */
function mockMedia(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

afterEach(() => vi.unstubAllGlobals());

const CSS = readFileSync(join(import.meta.dirname, "date-range-picker.css"), "utf8");

const PRESETS = [
  { id: "march", label: "March 2026", range: { start: new CalendarDate(2026, 3, 1), end: new CalendarDate(2026, 3, 31) } },
  { id: "week", label: "First week", range: { start: new CalendarDate(2026, 3, 2), end: new CalendarDate(2026, 3, 8) } },
];

const VALUE: DateRange = { start: new CalendarDate(2026, 3, 10), end: new CalendarDate(2026, 3, 14) };

const picker = (props: Record<string, unknown> = {}) => (
  <DateRangePicker label="Period" defaultValue={VALUE} {...props} />
);
const trigger = () => screen.getByRole("button", { name: /calendar/i });
const cell = (day: number, month = "March") =>
  screen.getByRole("button", { name: new RegExp(`(^|, )\\w+, ${month} ${day}, 2026( selected)?$`) });

describe("DateRangePicker", () => {
  it("is a labelled group of two date fields and a button", () => {
    render(picker());
    expect(screen.getByRole("group", { name: "Period" })).toBeInTheDocument();
    expect(screen.getAllByRole("spinbutton").length).toBe(6);
    expect(trigger()).toHaveAttribute("aria-haspopup", "dialog");
  });

  it("shows the description and says whether the field is required", () => {
    render(picker({ description: "Pick two days", necessity: "required" }));
    expect(screen.getByRole("group", { name: /Period/ })).toHaveAccessibleDescription(/Pick two days/);
    expect(screen.getByText("Required")).toBeInTheDocument();
  });

  it("opens a dialog with two months and no presets unless given", async () => {
    const user = userEvent.setup();
    mockMedia(false);
    render(picker());
    await user.click(trigger());
    expect(screen.getByRole("dialog", { name: "Period" })).toBeInTheDocument();
    expect(screen.getAllByRole("grid").length).toBe(2);
    expect(screen.queryByRole("group", { name: "Quick ranges" })).toBeNull();
    expect(document.querySelector(".dc-popover")).not.toBeNull();
  });

  it("moves by day with the arrow keys and by month with PageUp and PageDown", async () => {
    const user = userEvent.setup();
    render(picker());
    await user.click(trigger());
    await waitFor(() => expect(cell(10)).toHaveFocus());
    await user.keyboard("{ArrowRight}");
    expect(cell(11)).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(cell(18)).toHaveFocus();
    await user.keyboard("{ArrowLeft}{ArrowUp}");
    expect(cell(10)).toHaveFocus();
    await user.keyboard("{PageDown}");
    expect(cell(10, "April")).toHaveFocus();
    await user.keyboard("{PageUp}{PageUp}");
    expect(cell(10, "February")).toHaveFocus();
  });

  it("picks the start, then the end, with Enter, and closes", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(picker({ defaultValue: undefined, onChange }));
    await user.click(trigger());
    await user.keyboard("{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    const range = onChange.mock.calls[0]![0] as DateRange;
    expect(range.end.compare(range.start)).toBeGreaterThan(0);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("sets the range from a preset and closes the popup", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(picker({ presets: PRESETS, onChange }));
    await user.click(trigger());
    const presets = screen.getByRole("group", { name: "Quick ranges" });
    await user.click(within(presets).getByRole("button", { name: "First week" }));
    expect(onChange).toHaveBeenCalledWith(PRESETS[1]!.range);
    expect(screen.queryByRole("dialog")).toBeNull();
    const day = screen.getAllByRole("spinbutton").find((s) => s.getAttribute("data-type") === "day");
    expect(day).toHaveTextContent("2");
  });

  it("follows a controlled value", async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [value, setValue] = useState<DateRange | null>(VALUE);
      return (
        <>
          <DateRangePicker label="Period" value={value} onChange={setValue} presets={PRESETS} />
          <output>{value ? `${value.start.toString()}..${value.end.toString()}` : "none"}</output>
        </>
      );
    }
    render(<Controlled />);
    await user.click(trigger());
    await user.click(screen.getByRole("button", { name: "March 2026" }));
    expect(screen.getByRole("status")).toHaveTextContent("2026-03-01..2026-03-31");
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const user = userEvent.setup();
    render(picker());
    await user.click(trigger());
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it("marks the start, the end and the days between", async () => {
    const user = userEvent.setup();
    render(picker());
    await user.click(trigger());
    expect(cell(10)).toHaveAttribute("data-selection-start");
    expect(cell(14)).toHaveAttribute("data-selection-end");
    expect(cell(12)).toHaveAttribute("data-selected");
    expect(cell(12)).not.toHaveAttribute("data-selection-start");
    expect(cell(20)).not.toHaveAttribute("data-selected");
  });

  it("mutes dates outside the minimum and maximum and stops navigation there", async () => {
    const user = userEvent.setup();
    render(picker({ minValue: new CalendarDate(2026, 3, 5), maxValue: new CalendarDate(2026, 3, 25) }));
    await user.click(trigger());
    expect(cell(3)).toHaveAttribute("aria-disabled", "true");
    expect(cell(3)).toHaveAttribute("data-disabled");
    expect(cell(30)).toHaveAttribute("aria-disabled", "true");
    expect(cell(12)).not.toHaveAttribute("aria-disabled");
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("shows an invalid error that the field is linked to", () => {
    render(picker({ isInvalid: true, errorMessage: "Choose a shorter range" }));
    expect(screen.getByText("Choose a shorter range")).toBeVisible();
    const group = screen.getByRole("group", { name: /Period/ });
    expect(group).toHaveAccessibleDescription(/Choose a shorter range/);
    expect(group).toHaveAttribute("data-invalid");
  });

  it("is read-only inside a form that is pending and locked", async () => {
    const user = userEvent.setup();
    render(
      <Form isPending lockWhilePending>
        {picker()}
      </Form>,
    );
    expect(trigger()).toBeDisabled();
    await user.click(trigger());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("is dimmed and unreachable when disabled", () => {
    render(picker({ isDisabled: true }));
    expect(trigger()).toBeDisabled();
    expect(screen.getByRole("group", { name: /Period/ })).toHaveAttribute("data-disabled");
  });

  it("takes its month buttons' names from the locale", async () => {
    const user = userEvent.setup();
    render(<I18nProvider locale="de-DE">{picker()}</I18nProvider>);
    await user.click(screen.getByRole("button", { name: /kalender/i }));
    expect(screen.getByRole("button", { name: "Vorheriger Monat" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Nächster Monat" })).toBeInTheDocument();
  });

  it("takes the first day and the date order from the locale: Monday and day-month-year in fr-FR", async () => {
    const user = userEvent.setup();
    render(<I18nProvider locale="fr-FR">{picker()}</I18nProvider>);
    const types = screen.getAllByRole("spinbutton").map((s) => s.getAttribute("data-type"));
    expect(types.slice(0, 3)).toEqual(["day", "month", "year"]);
    await user.click(screen.getByRole("button", { name: /calendrier/i }));
    // Monday first: L M M J V S D, where en-US starts on Sunday.
    expect(Array.from(document.querySelectorAll("th"), (th) => th.textContent).slice(0, 7).join("")).toBe("LMMJVSD");
    expect(screen.getAllByRole("grid")[0]).toHaveAccessibleName(/mars 2026/i);
  });

  it("starts the week on Sunday and orders month-day-year in en-US", async () => {
    const user = userEvent.setup();
    render(<I18nProvider locale="en-US">{picker()}</I18nProvider>);
    const types = screen.getAllByRole("spinbutton").map((s) => s.getAttribute("data-type"));
    expect(types.slice(0, 3)).toEqual(["month", "day", "year"]);
    await user.click(trigger());
    expect(Array.from(document.querySelectorAll("th"), (th) => th.textContent).slice(0, 7).join("")).toBe("SMTWTFS");
  });

  it("shows one month in the phone sheet, with the presets above it", async () => {
    const user = userEvent.setup();
    mockMedia(true);
    render(picker({ presets: PRESETS }));
    await user.click(trigger());
    await waitFor(() => expect(document.querySelector(".dc-sheet")).not.toBeNull());
    const sheet = document.querySelector(".dc-sheet") as HTMLElement;
    expect(within(sheet).getAllByRole("grid").length).toBe(1);
    const presets = within(sheet).getByRole("group", { name: "Quick ranges" });
    const grid = within(sheet).getByRole("grid");
    expect(presets.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    await user.click(within(presets).getByRole("button", { name: "March 2026" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("has no accessibility violations, closed, open and invalid", async () => {
    const user = userEvent.setup();
    const { container } = render(
      picker({ presets: PRESETS, description: "Help", isInvalid: true, errorMessage: "No" }),
    );
    await expectNoAxeViolations(container);
    await user.click(trigger());
    await expectNoAxeViolations(document.body);
  });

  describe("stylesheet", () => {
    it("reads tokens only and sits in the components layer", () => {
      expect(CSS.trimStart().startsWith("@layer dc.components")).toBe(true);
      expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    });

    it("grows the calendar cells, presets and month buttons to the touch target on a coarse pointer", () => {
      const coarse = CSS.slice(CSS.indexOf("@media (pointer: coarse)"));
      expect(coarse).toMatch(/\.dc-calendar-cell[^{]*\{[^}]*var\(--dc-touch-target\)/);
      expect(coarse).toMatch(/\.dc-calendar-step[^{]*\{[^}]*var\(--dc-touch-target\)/);
      expect(coarse).toMatch(/\.dc-date-preset[^{]*\{[^}]*var\(--dc-touch-target\)/);
    });

    it("tells start, end, between and today apart without colour", () => {
      expect(CSS).toMatch(/\[data-selection-start\][^{]*\{[^}]*font-weight/);
      expect(CSS).toMatch(/\[data-selection-start\][^{]*\{[^}]*border-radius/);
      expect(CSS).toMatch(/\[data-today\][^{]*\{[^}]*font-weight/);
      expect(CSS).toMatch(/\[data-today\][^{]*\{[^}]*border:/);
    });

    it("draws the states with system colours in forced colours", () => {
      const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
      expect(forced).toMatch(/\[data-selection-start\][^{]*\{[^}]*background:\s*Highlight/);
      expect(forced).toMatch(/\[data-selection-start\][^{]*\{[^}]*color:\s*HighlightText/);
      expect(forced).toMatch(/\[data-today\][^{]*\{[^}]*CanvasText/);
      expect(forced).toMatch(/\[data-disabled\][^{]*\{[^}]*GrayText/);
      expect(forced).toMatch(/\[data-focus-visible\][^{]*\{[^}]*outline/);
      expect(forced).toMatch(/\.dc-date-segment\[data-focused\][^{]*\{[^}]*Highlight/);
    });
  });
});
