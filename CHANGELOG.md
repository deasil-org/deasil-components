# Changelog

## Unreleased

- Forms with `labelPlacement="side"` no longer leave empty space under a field that has no
  description or error: the label takes only the first row of the field's grid.
- Line and retention charts keep room above the drawing for the top value label, which was clipped
  in half.
- A Disclosure's content lines up with its title, past the chevron, rather than with the chevron.
- The links a ReportTable and a BarList draw have classes of their own (`dc-report-link`,
  `dc-bar-list-link`, `dc-bar-list-more-link`), so a product's rule for its own links can leave
  them out the way it leaves out every other `dc-` element.
- A Menu entry that is a link is drawn like the other entries, without a link's underline.

## 0.1.0

The first release: accessible React components built on React Aria Components, styled through
design tokens so each product keeps its own look.

### Foundations

- Design tokens (`--dc-*`) for colour, type, spacing, radii, shadows, controls, motion and layout,
  documented in `docs/tokens.md`.
- Three themes, each in light and dark, following the system setting or an explicit
  `data-theme`: AnalyticsTrend, a Joy UI look-alike and a Tailwind CSS look-alike. The two
  look-alikes are independent of, and not affiliated with, Joy UI and Tailwind CSS.
- `base.css` with cascade layers (`dc.reset`, `dc.base`, `dc.theme`, `dc.components`,
  `dc.adapt`), so a product's own CSS wins regardless of specificity or order.
- Larger controls under a coarse pointer (44px touch targets), and reduced motion when asked for.
- Windows forced colours (High Contrast) support across every component, chart and view.
- The library's own words in English, French, Spanish, Portuguese and German, chosen from React
  Aria's locale and overridable by props.
- Server rendering with clean hydration. The page layouts choose their phone form in CSS, so the
  first paint is already right. Sheets and table cards switch in after mount.

### Components

- Typography and icons.
- Button, LinkButton, Link, ToggleButton, ToggleButtonGroup and SegmentedLinks.
- TextField (single and multi-line), SearchField, NumberField and CodeField.
- Checkbox, CheckboxGroup, RadioGroup and Switch.
- Select and ComboBox, which open as a bottom sheet on a phone.
- Form, Fieldset, FormActions, FormMessage, FormFieldError and `useErrorSummary`.
- Menu and ListBox.
- Table, with cards on a phone, and Pagination.
- TagGroup, Badge, Meter, ProgressBar, Skeleton and EmptyState.
- Tabs, TabLinks, Breadcrumbs and Disclosure.
- Dialog, Modal, AlertDialog, Drawer, Popover and Tooltip.
- DateRangePicker.
- CodePanel, CopyButton, Section, Container and LanguageSelect.

### Charts (`deasil-components/charts`)

- ChartFrame, Sparkline and StatTile.
- LineChart and MultiLineChart.
- BarList and ReportTable.
- RetentionChart and Sankey.
- Choropleth. The library ships no map data; products pass their own geography.
- Every chart carries a data table, and charts recolour with the theme without a re-render.

### Views (`deasil-components/views`)

- AppShell and PageHeader.
- AuthLayout, ErrorPage and LegalPage.
- Hero, FeatureGrid, PricingTable and Questions, with `questionsData` for FAQ structured data.

### Quality

- A unit suite in Vitest and jsdom, covering:
  - behaviour
  - server rendering, including a run with no `window` or `document`
  - axe on every story
  - theme contrast and palette checks
  - runtime theme switching
  - forced-colours rules
  - prop-vocabulary and docs-coverage guards
- A Playwright suite over every story at 320px and 390px, in English and German. It checks:
  - no sideways page scroll
  - 44px touch targets
  - inputs that don't zoom
  - forced colours
- Storybook, with a toolbar for theme, mode, language and side-by-side themes.

### Coming next

- v0.2.0 and v0.3.0 follow, each with its own plan.
