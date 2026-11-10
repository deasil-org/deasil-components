# DateRangePicker

A labelled start and end date, typed into two date fields or picked from a calendar, built on
React Aria's `DateRangePicker`. The calendar opens beside the field, or as a bottom sheet at 600px
and narrower. Dates are `CalendarDate` values from `@internationalized/date`, which is a peer dependency: install it
in your app, in the range React Aria Components uses, so there is one copy. A range has no time
zone and no time of day. Presets are optional and are always the caller's: the library ships none.

```tsx
import { CalendarDate } from "@internationalized/date";
import { DateRangePicker } from "deasil-components";

<DateRangePicker
  label="Period"
  value={range}
  onChange={setRange}
  minValue={new CalendarDate(2026, 1, 1)}
  maxValue={new CalendarDate(2026, 12, 31)}
  presets={[
    {
      id: "march",
      label: "March",
      range: { start: new CalendarDate(2026, 3, 1), end: new CalendarDate(2026, 3, 31) },
    },
  ]}
/>
```

## Anatomy

```
.dc-field.dc-date-range-picker       data-open, data-invalid, data-disabled
  .dc-field-label                    with .dc-field-necessity when asked
  .dc-field-group                    the box
    .dc-date-input (start)           .dc-date-segment per month, day, year and separator
    .dc-date-separator
    .dc-date-input (end)
    .dc-date-trigger                 the calendar button
  .dc-field-description, .dc-field-error

Wide screens:  .dc-popover > .dc-date-dialog
Phones:        .dc-sheet-overlay > .dc-sheet > .dc-date-dialog

.dc-date-dialog
  .dc-date-presets (group "Quick ranges") > .dc-date-preset      only when presets are given
  .dc-calendar
    .dc-calendar-head > .dc-calendar-step (previous), .dc-calendar-heading, .dc-calendar-step (next)
    .dc-calendar-months > .dc-calendar-grid (one, or two on wide screens)
      .dc-calendar-weekday, .dc-calendar-cell
```

A cell carries React Aria's data attributes: `data-selected` (start, end and between),
`data-selection-start`, `data-selection-end`, `data-today`, `data-disabled`, `data-outside-month`,
`data-focus-visible` and `data-hovered`.

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `label` | `string` | | Required. Names the field and the popup's dialog. |
| `value`, `defaultValue` | `{ start: CalendarDate; end: CalendarDate } \| null` | | The range, controlled or not. |
| `onChange` | `(range) => void` | | Called when both ends are chosen, typed or picked, or when a preset is pressed. |
| `presets` | `{ id: string; label: string; range: { start; end } }[]` | none | Buttons above the calendar. Each sets the whole range and closes the popup. |
| `minValue`, `maxValue` | `CalendarDate` | | Days outside them are unavailable and muted, and the month buttons stop at them. |
| `description` | `ReactNode` | | Help text, linked to the field. |
| `errorMessage` | `ReactNode \| (validation) => string` | | Shown only while invalid, and linked to the field. |
| `necessity` | `"required" \| "optional"` | | Writes the word after the label, in the active language. |
| `placement`, `offset` | | `"bottom start"` | Where the popover sits on wide screens. |
| `className` | `string` | | Added after `dc-field dc-date-range-picker`. |

Every other prop keeps React Aria's name: `isDisabled`, `isReadOnly`, `isRequired`, `isInvalid`,
`validate`, `isDateUnavailable`, `name`, `startName`, `endName`, `autoFocus`, `defaultOpen` and so on.
Inside a `Form` that is pending with `lockWhilePending`, the field becomes read-only.

## Words and locale

Month names, weekday letters, the first day of the week and the order of day, month and year come
from React Aria's locale, so wrap the page in `I18nProvider` and they follow: in `fr-FR` the week
starts on Monday and the field reads day, month, year. The library's own words, `previousMonth`,
`nextMonth` and `quickRanges`, ship in English, French, Spanish, Portuguese and German.

## Variants

The field has one look. The calendar draws each state so that colour is never the only signal.

| State | Behaviour |
|---|---|
| Start and end | A filled, bold pill. |
| Between | A tinted band with square edges and no border. |
| Today | A ring and a bold number. |
| Unavailable | Muted and dimmed, `aria-disabled`, and not pressable. |
| Focused | A focus ring inside the cell. |
| Open | The box takes the accent border. |
| Invalid | Danger border; the error text is shown and linked to the field. |
| Disabled, read-only | Dimmed and not focusable, or typed into by nobody and not opened. |

In forced colours the ends are `Highlight` on `HighlightText`, the days between get a `Highlight`
border above and below, today a `CanvasText` ring, unavailable days `GrayText`, and the focused
date segment `Highlight`.

**Phones.** At 600px and narrower the calendar is a bottom sheet showing one month. The presets
stay in one row above it that scrolls sideways, so the month is never pushed off the screen. Cells,
presets and the month buttons are `--dc-touch-target` tall under `(pointer: coarse)`. At 320px
seven cells share the sheet's width, so each is slightly narrower than the touch target.

**Wide screens.** Two months sit side by side, and the month buttons move both.

## Departures

Compared with the earlier version:

- It is a form field, with a label, description, error, necessity and read-only and disabled
  states, where the earlier version was a row of period links with a "custom" button.
- The presets are passed in as data and none are built in. The earlier version's links to preset
  addresses, and the navigation after a choice, are the caller's to add through `onChange`.
- The start and end can be typed as well as picked.
- The calendar opens as a bottom sheet with one month on a phone, and two months on wide screens.
- Month navigation uses the library's own words in five languages, and stops at `minValue` and
  `maxValue`.
- Start, end, between and today are told apart by shape, weight and border, not by colour alone,
  and each has a forced-colours rule.
- Colours, radii, sizes and motion are tokens, and cells grow to the touch target under a coarse
  pointer.
