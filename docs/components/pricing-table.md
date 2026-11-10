# PricingTable

Plans side by side, each a card with its name, price, features and action. Import it from
`deasil-components/views`.

```tsx
import { PricingTable } from "deasil-components/views";

<PricingTable
  plans={[
    { id: "starter", name: "Starter", price: "$0", period: "per month", features: ["One project"], action: <LinkButton href="/start">Start</LinkButton> },
    { id: "team", name: "Team", price: "$29", period: "per month", features: ["Ten projects", "Shared access"], action: <LinkButton href="/team">Choose Team</LinkButton>, highlighted: true },
  ]}
/>
```

## Anatomy

```
ul.dc-pricing
  li.dc-plan                     data-highlighted="true" | "false"
    .dc-plan-head
      h3.dc-plan-name
      span.dc-plan-flag          "Recommended", only when highlighted
    div.dc-plan-price
      div.dc-plan-amount        price
      div.dc-plan-period        period
    p.dc-plan-description
    ul.dc-plan-features
      li.dc-plan-feature         a check (aria-hidden) and the feature
    .dc-plan-action
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `plans` | `PricingPlan[]` | | Required. `{ id, name, price, period?, description?, features, action, highlighted? }`. |
| `headingLevel` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | `3` | The level of each plan's name. |
| `recommendedLabel` | `string` | the library's word | Overrides the label on the highlighted plan. |

`price` is a `ReactNode`: write the figure and its currency as you want it shown, because the table does no
currency or number formatting. `features` are strings, drawn as a real list.

"Recommended" comes from `useStrings` (`recommended`), in English, French, Spanish, Portuguese and German.

## Variants

A highlighted plan is marked by a visible label and a heavier accent border, never by colour alone. In
forced colours its border is `Highlight`, every other card's is `CanvasText`, and the label gets a
`ButtonText` border, since shadows and tints disappear.

The plans share the row and wrap as the width allows. At 600px and narrower each plan is a stacked card in
one column, decided by CSS so the server's markup is already right on a phone. Each action sits at the foot
of its card, so buttons line up when the features differ in length. Every text part breaks long words.

## Departures

Compared with the earlier version, which was written for one product:

- Currencies, event allowances and pause rules are gone; the price, period and features are the caller's.
- The plans are a list of cards, not a comparison grid of rows.
- The highlighted plan has a label and a border in place of a colour change.
