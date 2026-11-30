# deasil-components

A React component library built on React Aria Components. It provides accessible, themeable building blocks, charts and views, styled through design tokens so each product keeps its own look.

- Accessible by construction: React Aria supplies keyboard, focus and screen-reader behaviour, and every component is tested with axe.
- Themeable: every colour, size and font is a `--dc-*` custom property set by a theme. Three themes ship, and [writing another](docs/theming.md) is one CSS file and one TypeScript file.
- Phone-first: everything works from 320px wide, menus and pickers open as sheets, and tables can become cards.
- Server-rendered: every component renders with `react-dom/server` and hydrates without a mismatch.
- Five languages for the library's own words: English, French, Spanish, Portuguese and German.
- Plain CSS in cascade layers, so a product's own CSS wins without `!important`. See [styling options](docs/styling-options.md).

## Install

Install straight from git, pinned to a tag:

```json
"deasil-components": "github:deasil-org/deasil-components#v0.1.3"
```

React, React DOM, React Aria Components and `@internationalized/date` are peer dependencies:

```sh
pnpm add react react-dom react-aria-components @internationalized/date
```

`@internationalized/date` is a peer so that your app and the library share one copy: its `CalendarDate`
carries a private brand, and two installed copies make TypeScript reject your values. Use the range
React Aria Components uses.

The package ships TypeScript sources and CSS, with no build step of its own, so your bundler compiles
it with the rest of your app.

Because the TypeScript is compiled with your compiler settings, those settings matter. The library
compiles cleanly under `strict` and `noUncheckedIndexedAccess`, which its own checks use, and under
`skipLibCheck` either way. `exactOptionalPropertyTypes` is not supported: the props are written with
optional properties that accept `undefined`, as React Aria Components' are, and turning the flag on
reports errors in the library's source.

## Styles

Import three stylesheets once, at the root of your app, in this order: `base.css`, one theme, and that theme's fonts file.

```ts
import "deasil-components/base.css";
import "deasil-components/themes/analyticstrend.css";
import "deasil-components/themes/analyticstrend-fonts.css";
```

- `base.css` declares the cascade layers (`dc.reset`, `dc.base`, `dc.theme`, `dc.components`, `dc.adapt`) and the page defaults. Import it first.
- A theme sets every token. The three that ship are `analyticstrend`, `joy` and `tailwind`; see [theming](docs/theming.md). The fonts file loads the theme's font faces from `@fontsource`, which the library depends on, so nothing is fetched from a font host. Skip it if your product loads its own fonts.
- Component CSS is imported by the components themselves.

## Use

Wrap the app in `I18nProvider` from React Aria Components. It tells the library which language to use for its own words, and how to write numbers and dates.

```tsx
import { I18nProvider } from "react-aria-components";
import { Button, Heading, Text } from "deasil-components";

export function App() {
  return (
    <I18nProvider locale="en-US">
      <Heading level={1}>Visitors</Heading>
      <Text muted>Counted over the last 30 days.</Text>
      <Button onPress={() => alert("Saved")}>Save</Button>
    </I18nProvider>
  );
}
```

There are four entry points:

| Import | What it holds |
|---|---|
| `deasil-components` | Buttons, fields, forms, menus, dialogs, tabs, tables, typography and the rest of the building blocks. |
| `deasil-components/charts` | Charts, maps, stat tiles and the helpers they share. |
| `deasil-components/views` | Page-sized pieces: app shell, auth layout, hero, pricing table and others. |
| `deasil-components/icons` | `Icon`, which draws a `lucide-react` icon at a control size. |

Components take three look props, `variant`, `tone` and `size`, with the same values everywhere. Every other prop keeps React Aria's name. See [props](docs/props.md).

### Light and dark

With no attribute, the browser's preference decides. For an explicit mode, set `data-theme` on `<html>`:

```html
<html data-theme="dark"> <!-- or "light" -->
```

An explicit choice wins in both directions, and changing it at runtime recolours everything, charts and maps included, with no re-render. Any element that carries `data-theme` is themed for that mode too, so a region of a page can differ from the rest.

```ts
document.documentElement.dataset.theme = "dark";
```

### Breakpoints

Two breakpoints are used throughout, and both are fixed in the CSS, because CSS variables cannot be used in media queries:

| Name | Media query | Used for |
|---|---|---|
| Narrow | `max-width: 600px` | Phone layouts: sheets instead of popovers, cards instead of table rows, a single column. |
| Wide | `min-width: 960px` | Wider layouts, such as the auth layout, the feature grid and forms with labels beside their fields. |

Touch layouts are chosen by `(pointer: coarse)`, not by width: controls grow to 44px there.
In your own CSS, use the same two queries to line up with the library.

## Commands

| Command | What it does |
|---|---|
| `pnpm test` | Runs the unit tests with Vitest in jsdom: behaviour, accessibility checks with axe, server rendering, the themes' contrast and completeness, and the documentation guards. |
| `pnpm test:mobile` | Runs the browser tests with Playwright against a static Storybook build: a 320px phone, German and English, overlays inside overlays, forced colours, and the cascade layers. Build Storybook first with `pnpm build-storybook`. |
| `pnpm typecheck` | Type-checks the library, its tests and the themes with `tsc`. |
| `pnpm lint` | Lints with oxlint. |
| `pnpm storybook` | Starts Storybook on port 6006: every component in every variant, tone, size and state, in all three themes, light and dark, and in each language. |
| `pnpm build-storybook` | Builds the static Storybook that `pnpm test:mobile` uses. |

## Documentation

Every component has a page with its anatomy, props, variants and departures from the version it replaced. Start with [props](docs/props.md) and [theming](docs/theming.md). The same list is in [docs/README.md](docs/README.md).

### Foundations

- [Props: variant, tone and size](docs/props.md)
- [Design tokens](docs/tokens.md)
- [Theming](docs/theming.md)
- [Styling options, and why the library uses plain CSS](docs/styling-options.md)

### Buttons and links

- [Button and LinkButton](docs/components/button.md)
- [Link](docs/components/link.md)
- [ToggleButton and ToggleButtonGroup](docs/components/toggle-button.md)
- [SegmentedLinks](docs/components/segmented-links.md)
- [CopyButton](docs/components/copy-button.md)

### Text, icons and language

- [Typography: Heading, Text, Eyebrow, Prose and Code](docs/components/typography.md)
- [Icon](docs/components/icons.md)
- [Strings and formatting: useStrings and formatNumber](docs/components/i18n.md)

### Fields and choices

- [TextField](docs/components/text-field.md)
- [SearchField](docs/components/search-field.md)
- [NumberField](docs/components/number-field.md)
- [CodeField](docs/components/code-field.md)
- [Checkbox, CheckboxGroup, RadioGroup and Switch](docs/components/checkbox.md)
- [Select](docs/components/select.md)
- [ComboBox](docs/components/combo-box.md)
- [LanguageSelect](docs/components/language-select.md)
- [DateRangePicker](docs/components/date-range-picker.md)
- [ListBox](docs/components/list-box.md)

### Forms

- [Form and useErrorSummary](docs/components/form.md)
- [FormMessage](docs/components/form-message.md)
- [FormActions](docs/components/form-actions.md)
- [Fieldset](docs/components/fieldset.md)

### Menus and overlays

- [Menu](docs/components/menu.md)
- [Popover](docs/components/popover.md)
- [Tooltip](docs/components/tooltip.md)
- [Dialog](docs/components/dialog.md)
- [Modal](docs/components/modal.md)
- [Drawer](docs/components/drawer.md)
- [AlertDialog](docs/components/alert-dialog.md)

### Navigation

- [Tabs](docs/components/tabs.md)
- [TabLinks](docs/components/tab-links.md)
- [Breadcrumbs](docs/components/breadcrumbs.md)
- [Disclosure and DisclosureGroup](docs/components/disclosure.md)

### Data and status

- [Table and Pagination](docs/components/table.md)
- [TagGroup](docs/components/tag-group.md)
- [Badge](docs/components/badge.md)
- [ProgressBar](docs/components/progress-bar.md)
- [Meter](docs/components/meter.md)
- [Skeleton](docs/components/skeleton.md)
- [EmptyState](docs/components/empty-state.md)
- [CodePanel](docs/components/code-panel.md)

### Layout

- [Container](docs/components/container.md)
- [Section](docs/components/section.md)

### Charts and maps

- [ChartFrame](docs/components/chart-frame.md)
- [LineChart](docs/components/line-chart.md)
- [MultiLineChart](docs/components/multi-line-chart.md)
- [RetentionChart](docs/components/retention-chart.md)
- [Sparkline](docs/components/sparkline.md)
- [StatTile](docs/components/stat-tile.md)
- [BarList](docs/components/bar-list.md)
- [ReportTable](docs/components/report-table.md)
- [Sankey](docs/components/sankey.md)
- [Choropleth](docs/components/choropleth.md)
- [Chart helpers](docs/components/chart-helpers.md)

### Views

- [AppShell](docs/components/app-shell.md)
- [AuthLayout](docs/components/auth-layout.md)
- [ErrorPage](docs/components/error-page.md)
- [LegalPage](docs/components/legal-page.md)
- [PageHeader](docs/components/page-header.md)
- [FeatureGrid](docs/components/feature-grid.md)
- [Hero](docs/components/hero.md)
- [PricingTable](docs/components/pricing-table.md)
- [Questions](docs/components/questions.md)

## Licence

MIT. See [LICENSE](LICENSE).
