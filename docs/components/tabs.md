# Tabs

Underlined tabs for switching views inside one page, built on React Aria's `Tabs`, `TabList`, `Tab`
and `TabPanel`. React Aria supplies the tabs pattern: arrow keys between tabs, Home and End, and each
panel named by its tab. Tabs that change the URL are `TabLinks` instead.

```tsx
import { Tab, TabList, TabPanel, Tabs } from "deasil-components";

<Tabs defaultSelectedKey="overview">
  <TabList aria-label="Reports">
    <Tab id="overview">Overview</Tab>
    <Tab id="pages">Pages</Tab>
  </TabList>
  <TabPanel id="overview">…</TabPanel>
  <TabPanel id="pages">…</TabPanel>
</Tabs>
```

## Anatomy

```
.dc-tabs
  .dc-tab-list                       role=tablist, named by aria-label
    .dc-tab                          role=tab, data-selected, data-disabled
      span                           the label
      .dc-tab-indicator              the underline, in the selected tab only, aria-hidden
  .dc-tab-panel                      role=tabpanel
```

## Props

| Prop | On | Notes |
|---|---|---|
| `selectedKey`, `defaultSelectedKey`, `onSelectionChange` | `Tabs` | As in React Aria. |
| `keyboardActivation` | `Tabs` | `automatic` (default) selects on arrow keys; `manual` waits for Enter. |
| `isDisabled`, `disabledKeys` | `Tabs` | |
| `aria-label` | `TabList` | Required. Names the list. |
| `id` | `Tab`, `TabPanel` | Matches a tab to its panel. |
| `isDisabled` | `Tab` | Skipped by the arrow keys. |
| `className` | all | Added after the component's own class. |

Orientation is horizontal only.

## Variants

There is no variant, tone or size: tabs are one look. The selected tab is in the text colour with a
semibold label and a 2px accent underline, so the state does not rest on colour alone. The underline
glides from one tab to the next. Hover darkens the text, a press draws the underline in the strong
border colour, and a disabled tab is dimmed.

Motion follows `--dc-motion-normal`. The underline is a shared element whose animation React Aria
reads from the element's computed `transition`, which a zero-length token alone does not stop, so
`prefers-reduced-motion: reduce` sets `transition: none` on it and the underline jumps.

On a screen 600px wide or narrower the tab list stops wrapping and scrolls sideways inside itself,
without a scrollbar, and nothing else on the page moves sideways. The selected tab is scrolled to the
middle of the list on first render and whenever it becomes selected, without scrolling the page.
Under a coarse pointer every tab reaches `--dc-touch-target`.

In forced colours the underline is drawn as a `Highlight` border, because backgrounds are dropped,
and the selected label is `Highlight`.

## Departures

Compared with the earlier version: the underline is a React Aria `SelectionIndicator` inside a
`SharedElementTransition` rather than a border that changes colour, so it moves between tabs; the
components are typed with their own props rather than passing React Aria's through; the list scrolls
sideways on a phone for `Tabs` as well as for the link version; and the selected tab is brought into
view. Tabs no longer overlap the list's hairline by a pixel, because a scrolling list would clip it,
so the underline sits just under the tab and above the hairline.
