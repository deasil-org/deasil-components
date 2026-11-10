# Fieldset

A group of related fields under a legend, such as an address or a set of preferences.

```tsx
<Fieldset legend="Billing address" description="Where we send invoices.">
  <TextField label="Street" name="street" />
  <TextField label="City" name="city" />
</Fieldset>
```

## Anatomy

```
fieldset.dc-fieldset               a group named by its legend; aria-describedby points at the description
  legend.dc-fieldset-legend
  p.dc-fieldset-description        only with description
  ...fields
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `legend` | `ReactNode` | | Required. Names the group for assistive technology. |
| `description` | `ReactNode` | | Help text for the whole group, announced after its name. |
| `className` | `string` | | Added after `dc-fieldset`. |

## Variants

One look: no border and no padding, a heading-sized legend, and a grid of its fields. Group
related fields in a Fieldset when the form is long enough that headings help; for a short form,
leave it out.

## Forced colours

In Windows High Contrast and other forced-colours modes, the system replaces the colours. What shows: a Fieldset draws no border or fill of its own, so nothing changes: its legend and description use the system text colours, and the fields inside follow their own notes.

## Departures

This component is new. Unlike the browser's default, the fieldset draws no border and its legend
is not set into one, so it lines up with the page.
