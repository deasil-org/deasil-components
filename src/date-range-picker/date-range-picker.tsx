import type { CalendarDate } from "@internationalized/date";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  CalendarHeaderCell,
  DateInput,
  DateRangePicker as AriaDateRangePicker,
  type DateRangePickerProps as AriaDateRangePickerProps,
  DateRangePickerStateContext,
  DateSegment,
  Dialog,
  Heading,
  RangeCalendar,
  type PopoverProps,
} from "react-aria-components";
import { useContext } from "react";
import { Button } from "../button/button.tsx";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { FieldDescription, FieldErrorText, FieldGroup, FieldLabel } from "../shared/field.tsx";
import { useFormLock } from "../shared/form-pending.ts";
import { ResponsiveOverlay } from "../shared/responsive-overlay.tsx";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import "../text-field/text-field.css";
import "./date-range-picker.css";

/** Two calendar days, the first no later than the last. */
export interface DateRange {
  start: CalendarDate;
  end: CalendarDate;
}

/** A range the person can pick in one press, named in the caller's words. */
export interface DateRangePreset {
  id: string;
  label: string;
  range: DateRange;
}

export interface DateRangePickerProps
  extends Omit<
      AriaDateRangePickerProps<CalendarDate>,
      "children" | "className" | "value" | "defaultValue" | "onChange" | "minValue" | "maxValue" | "aria-label" | "aria-labelledby"
    >,
    Pick<PopoverProps, "placement" | "offset"> {
  /** Names the field and, in the popup, the dialog. */
  label: string;
  description?: React.ReactNode;
  /** Shown while the field is invalid. A function receives the validation result. */
  errorMessage?: React.ComponentProps<typeof FieldErrorText>["children"];
  /** Writes "Required" or "Optional" after the label, in the active language. */
  necessity?: "required" | "optional";
  /** Ranges offered above the calendar. None are offered unless the caller passes some. */
  presets?: DateRangePreset[];
  value?: DateRange | null;
  defaultValue?: DateRange | null;
  onChange?: (range: DateRange | null) => void;
  /** The earliest day that can be picked. Earlier days are unavailable. */
  minValue?: CalendarDate | null;
  /** The latest day that can be picked. Later days are unavailable. */
  maxValue?: CalendarDate | null;
  className?: string;
}

/**
 * A labelled start and end date, typed or picked from a calendar. The calendar
 * opens beside the field, or as a bottom sheet on a phone, and shows two months
 * on a wide screen and one on a phone. Month and weekday names, the first day
 * of the week and the order of day, month and year come from the active locale.
 * Presets, when given, sit above the calendar and set the whole range at once.
 */
export function DateRangePicker({
  label,
  description,
  errorMessage,
  necessity,
  presets,
  placement = "bottom start",
  offset,
  className,
  ...props
}: DateRangePickerProps) {
  // A locked form makes the field read-only; typing and the popup are both off.
  const locked = useFormLock();
  return (
    <AriaDateRangePicker
      {...props}
      aria-label={undefined}
      isReadOnly={props.isReadOnly || locked}
      className={className ? `dc-field dc-date-range-picker ${className}` : "dc-field dc-date-range-picker"}
    >
      <FieldLabel necessity={necessity}>{label}</FieldLabel>
      <FieldGroup>
        <DateInput slot="start" className="dc-date-input">
          {(segment) => <DateSegment segment={segment} className="dc-date-segment" />}
        </DateInput>
        <span aria-hidden="true" className="dc-date-separator">
          –
        </span>
        <DateInput slot="end" className="dc-date-input">
          {(segment) => <DateSegment segment={segment} className="dc-date-segment" />}
        </DateInput>
        <Button variant="plain" tone="neutral" size="sm" className="dc-date-trigger">
          <Icon icon={CalendarDays} size="sm" />
        </Button>
      </FieldGroup>
      {description ? <FieldDescription>{description}</FieldDescription> : null}
      <FieldErrorText>{errorMessage}</FieldErrorText>
      <ResponsiveOverlay hasDialog label={label} placement={placement} offset={offset}>
        <Dialog className="dc-date-dialog">
          {presets?.length ? <Presets presets={presets} /> : null}
          <Calendar />
        </Dialog>
      </ResponsiveOverlay>
    </AriaDateRangePicker>
  );
}

/** Buttons that each set the whole range and close the popup. */
function Presets({ presets }: { presets: DateRangePreset[] }) {
  const t = useStrings();
  const state = useContext(DateRangePickerStateContext);
  return (
    <div role="group" aria-label={t("quickRanges")} className="dc-date-presets">
      {presets.map((preset) => (
        <Button
          key={preset.id}
          variant="outlined"
          tone="neutral"
          size="sm"
          className="dc-date-preset"
          onPress={() => {
            state?.setValue(preset.range);
            state?.setOpen(false);
          }}
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );
}

/** One month on a phone, two beside each other on a wide screen. */
function Calendar() {
  const t = useStrings();
  const months = useIsNarrow() ? 1 : 2;
  return (
    <RangeCalendar className="dc-calendar" visibleDuration={{ months }}>
      <header className="dc-calendar-head">
        <Button slot="previous" variant="plain" tone="neutral" size="sm" className="dc-calendar-step" aria-label={t("previousMonth")}>
          <Icon icon={ChevronLeft} size="sm" />
        </Button>
        <Heading className="dc-calendar-heading" />
        <Button slot="next" variant="plain" tone="neutral" size="sm" className="dc-calendar-step" aria-label={t("nextMonth")}>
          <Icon icon={ChevronRight} size="sm" />
        </Button>
      </header>
      <div className="dc-calendar-months">
        {Array.from({ length: months }, (_, month) => (
          <CalendarGrid key={month} offset={{ months: month }} className="dc-calendar-grid">
            <CalendarGridHeader>
              {(day) => <CalendarHeaderCell className="dc-calendar-weekday">{day}</CalendarHeaderCell>}
            </CalendarGridHeader>
            <CalendarGridBody>{(date) => <CalendarCell date={date} className="dc-calendar-cell" />}</CalendarGridBody>
          </CalendarGrid>
        ))}
      </div>
    </RangeCalendar>
  );
}
