import { CalendarDate } from "@internationalized/date";
import type { Meta, StoryObj } from "@storybook/react";
import { useId, useState } from "react";
import { I18nProvider } from "react-aria-components";
import { DateRangePicker, type DateRange, type DateRangePreset } from "./date-range-picker.tsx";

const meta = {
  title: "DateRangePicker",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const grid = { display: "grid", gap: "var(--dc-space-5)", maxWidth: "32rem" } as const;

// Fixed days, so every story looks the same whenever it is opened.
const MARCH: DateRange = { start: new CalendarDate(2026, 3, 10), end: new CalendarDate(2026, 3, 14) };

const PRESETS: DateRangePreset[] = [
  { id: "first-week", label: "First week", range: { start: new CalendarDate(2026, 3, 2), end: new CalendarDate(2026, 3, 8) } },
  { id: "march", label: "All of March", range: { start: new CalendarDate(2026, 3, 1), end: new CalendarDate(2026, 3, 31) } },
  { id: "quarter", label: "First quarter", range: { start: new CalendarDate(2026, 1, 1), end: new CalendarDate(2026, 3, 31) } },
];

export const Basics: Story = {
  render: () => (
    <div style={grid}>
      <DateRangePicker label="Period" defaultValue={MARCH} />
      <DateRangePicker label="Empty" description="Type the days or open the calendar." necessity="optional" />
      <DateRangePicker label="With presets" defaultValue={MARCH} presets={PRESETS} />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={grid}>
      <DateRangePicker label="Required" necessity="required" defaultValue={MARCH} />
      <DateRangePicker label="Disabled" isDisabled defaultValue={MARCH} />
      <DateRangePicker label="Read only" isReadOnly defaultValue={MARCH} />
      <DateRangePicker
        label="Invalid"
        isInvalid
        defaultValue={MARCH}
        description="The report covers up to 30 days."
        errorMessage="Choose a range of 30 days or fewer."
      />
    </div>
  ),
};

/** Days before the first and after the last are muted, and the month buttons stop at the edges. */
export const MinAndMax: Story = {
  render: () => (
    <div style={grid}>
      <DateRangePicker
        label="Within the quarter"
        defaultValue={MARCH}
        minValue={new CalendarDate(2026, 1, 1)}
        maxValue={new CalendarDate(2026, 3, 31)}
        presets={PRESETS}
      />
    </div>
  ),
};

function Controlled() {
  const [range, setRange] = useState<DateRange | null>(MARCH);
  const id = useId();
  return (
    <div style={grid}>
      <DateRangePicker label="Period" value={range} onChange={setRange} presets={PRESETS} aria-describedby={id} />
      <output id={id}>{range ? `${range.start.toString()} to ${range.end.toString()}` : "No range"}</output>
    </div>
  );
}

export const ControlledRange: Story = { render: () => <Controlled /> };

/** Month and weekday names, the first day of the week and the order of the date follow the locale. */
export const Locales: Story = {
  render: () => (
    <div style={grid}>
      {["fr-FR", "de-DE", "pt-BR", "es-ES"].map((locale) => (
        <I18nProvider key={locale} locale={locale}>
          <DateRangePicker label={locale} defaultValue={MARCH} />
        </I18nProvider>
      ))}
    </div>
  ),
};

/** At 600px and narrower the calendar is a bottom sheet with one month, the presets above it. */
export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={grid}>
      <DateRangePicker label="Period" defaultValue={MARCH} presets={PRESETS} />
    </div>
  ),
};
