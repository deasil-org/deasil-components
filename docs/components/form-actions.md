# FormActions

The form's buttons in a row: submit, cancel and any secondary action.

```tsx
<FormActions align="end">
  <Button type="button" variant="plain">Cancel</Button>
  <Button type="submit">Save</Button>
</FormActions>
```

## Anatomy

```
div.dc-form-actions                data-align="start" | "end"
  ...buttons
```

## Props

| Prop | Type | Default | Notes |
|---|---|---|---|
| `align` | `"start" \| "end"` | `"start"` | Which side the buttons gather on above 600px. |
| `className` | `string` | | Added after `dc-form-actions`. |

## Variants

Above 600px the buttons sit in a wrapping row. At 600px and below they stack, each the full width,
in the order written, so the primary action is first under the thumb only if it comes first in
the markup. The breakpoint is fixed in the stylesheet.

## Departures

This component is new.
