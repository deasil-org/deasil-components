# Styling options, and why the library uses plain CSS

React Aria Components has no styles of its own. Its documentation describes several ways to style
it, and the library had to choose one. This page lists the options, gives the reasons for the
choice, and explains how a product keeps control of the result.

## The options React Aria documents

1. **Plain CSS with data attributes.** Each component takes a `className`, and React Aria sets
   data attributes for its state: `data-hovered`, `data-pressed`, `data-focus-visible`,
   `data-selected`, `data-disabled`, `data-invalid` and so on. Any stylesheet can target them:
   `.my-button[data-pressed] { ... }`. Class names can also be written as a function of the state
   (a render prop).
2. **Its Tailwind CSS plugin.** The `tailwindcss-react-aria-components` plugin adds variants such
   as `hover:`, `pressed:` and `selected:` that read the same data attributes, so state styling can
   be written as utility classes. It needs Tailwind CSS in the product's build. (The library is
   independent of, and not affiliated with, Tailwind CSS.)
3. **Style macros.** React Spectrum's `style` macro writes styles in TypeScript and compiles them
   to atomic CSS at build time. It needs a bundler plugin for the macro, and ties the styling of a
   component to that system.

## Why plain CSS with variables

- **No build step.** The library ships `.css` files and TypeScript sources. Nothing has to be
  compiled, configured or kept in step with a bundler plugin for the styles to work.
- **A product can use any styling.** The components emit ordinary classes (`dc-button`) and data
  attributes (`data-variant`, `data-tone`, `data-size`, plus React Aria's state attributes). A
  product written in Tailwind CSS, in CSS modules, in a CSS-in-JS system or in a hand-written
  stylesheet can restyle any of them in the way it already works. The library does not force a
  choice on the products that use it.
- **One source for the look.** Every colour, size, radius and font is a custom property named
  `--dc-*`, set by a theme. Changing a theme changes every component, and so does changing one
  token in a product's stylesheet. Custom properties also change at runtime, so switching light and
  dark recolours charts and maps without a re-render.
- **Cascade layers keep the product in control.** See below.

## Cascade layers

`base.css` begins by declaring the order of three layers:

```css
@layer dc.reset, dc.base, dc.components;
```

| Layer | What is in it |
|---|---|
| `dc.reset` | `box-sizing: border-box`, and nothing else. |
| `dc.base` | The page defaults: the body's font, size and colours, the heading font, `.dc-visually-hidden` and the focus-ring rule. |
| `dc.components` | Every component's CSS. All of it. No `.dc-` rule is written outside this layer. |

CSS that is not in any layer always beats CSS that is, whatever the specificity or the order in the
file. So **a product's ordinary, unlayered CSS overrides a component rule**, even when the component
rule is more specific:

```css
/* The library's rule is .dc-button[data-variant][data-tone] { ... }: three selectors. */
.save-button {
  border-radius: 0; /* wins, with one class */
}
```

The reduced-motion and touch-target settings in `base.css` are not layered: they set tokens (the
motion durations and the control heights) on `:root` and on any element with `data-theme`, and their
selector is deliberately stronger than a theme's, so they apply on top of any theme. To change those
tokens for a region, set them on an element that carries `data-theme`, with a selector as strong
as `[data-theme][data-theme]`.

A product therefore never needs `!important`, a doubled selector, or a particular import order to
win against the library. Two things follow:

- **Import `base.css` first.** It is what declares the layer order. A stylesheet that is loaded
  earlier and has no layers still wins, but keep `base.css` first so the layers are ordered the way
  the library expects.
- **Keep your own overrides unlayered**, or put them in a layer you declare after the library's
  (`@layer dc.reset, dc.base, dc.components, product;`). A later layer beats an earlier one.

One caution: for `!important` declarations the order inverts, and a layered `!important` beats an
unlayered one. The library uses `!important` in two forced-colours rules only, which keep a chart's lines and
fills readable in High Contrast, and nowhere else.

A browser test holds this in place: `test/mobile/layers.spec.ts` loads the real component CSS and
checks that an unlayered product rule beats a component rule of higher specificity, and that every
`.dc-` rule in the built CSS sits inside `dc.components`.

## Styling a component

Reach for the cheapest tool that does the job:

1. **Change a token** to change a component everywhere, such as `--dc-radius-control` or
   `--dc-color-accent`. Scope it to a region by setting it on an element: tokens inherit.
2. **Pass a `className`** to a component, and write a rule for it. Component classes are named
   `dc-<name>`, and state and options are data attributes, so a rule can read them:

   ```css
   .toolbar .dc-button[data-variant="plain"][data-hovered] {
     text-decoration: underline;
   }
   ```
3. **Use the data attributes** `data-variant`, `data-tone` and `data-size` when a rule should
   depend on what a component is, and React Aria's state attributes when it should depend on what
   is happening to it.

See [props](props.md) for the values each of the three takes, and [tokens](tokens.md) for every
token.
