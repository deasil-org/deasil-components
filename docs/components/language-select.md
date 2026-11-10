# LanguageSelect

A `Select` of languages, each named in its own language. It lists only what it is given and changes
nothing itself.

```tsx
import { LanguageSelect } from "deasil-components";

<LanguageSelect
  locales={[
    { id: "en", name: "English" },
    { id: "fr", name: "Français" },
  ]}
  value={locale}
  onChange={setLocale}
/>
```

## Anatomy

The anatomy of `Select`, with the `dc-language-select` class on the field. Each option, and its label
inside, carries `lang` set to the language's `id`.

## Props

| Prop | Notes |
|---|---|
| `locales` | `{ id, name }[]`. `id` is a BCP 47 tag; `name` is the language's own name. |
| `value` | The `id` of the chosen language. |
| `onChange` | Called with the `id` that was chosen. |
| `label` | Names the field. Defaults to "Language" in the active language (English, French, Spanish, Portuguese, German). |
| `description`, `isDisabled`, `name`, `className` | As on `Select`. |

## Variants

There is no variant, tone or size. On a phone the list opens as a sheet, as `Select` does. Because
each option carries `lang`, a screen reader says "Deutsch" in German even when the page is in English.
The chosen language carries the check mark `Select` draws.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: It is a Select, so it follows the same rules: a `Highlight` border while open, `Highlight` with `HighlightText` for the option under the pointer or focus and for the chosen one.

## Departures

Compared with the earlier version: it is a `Select` rather than a menu of links, so it takes
`locales`, `value` and `onChange` and has no list, routing or storage of its own; the label is
visible and translated; and `lang` is on the option as well as on its text. `Select` options now take
an optional `lang` for this.
