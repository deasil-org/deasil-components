# Theming

A theme is the set of values behind the design tokens. Components read tokens and never hold a
colour or size of their own, so a new theme changes every component at once and needs no component
code. This page shows how to write one. [tokens](tokens.md) lists every token and its job.

## The three themes that ship

| File | Look |
|---|---|
| `themes/analyticstrend.css` | Signal violet in light and Graphite in dark: AnalyticsTrend's own look. |
| `themes/joy.css` | Modelled on Joy UI's default theme. Independent of, and not affiliated with, Joy UI. |
| `themes/tailwind.css` | Modelled on Tailwind CSS's default theme. Independent of, and not affiliated with, Tailwind CSS. |

Each theme is three files:

| File | What it holds |
|---|---|
| `themes/<name>.css` | The values, as CSS custom properties. This is what a product imports. |
| `themes/<name>.ts` | The same values as a typed `Theme` object. The tests and Storybook read it. |
| `themes/<name>-fonts.css` | The font faces the theme uses, bundled from `@fontsource` so nothing is fetched from a font host. |

## Writing a theme

1. **Copy one of the three.** Copy the `.css`, `.ts` and `-fonts.css` files under a new name. Start
   from the one closest to what you want.
2. **Keep the CSS shape.** The stylesheet states the layer order, then holds three blocks inside
   `@layer dc.theme`, and the order of the blocks matters. In a layer, a product's own unlayered
   `:root` or `html` rule overrides the theme's tokens, whatever its selector and wherever it loads:

   ```css
   @layer dc.reset, dc.base, dc.theme, dc.components, dc.adapt;

   @layer dc.theme {
   /* Light mode, and every token that is not a colour or a shadow. */
   :root,
   [data-theme] {
     --dc-color-surface: #ffffff;
     /* ...every --dc-* token... */
     color-scheme: light;
   }

   /* An explicit choice wins, in both directions. Every colour, and the two shadows. */
   [data-theme="dark"] {
     --dc-color-surface: #111214;
     /* ...every colour token and --dc-shadow-raised and --dc-shadow-overlay... */
     color-scheme: dark;
   }

   /* With no data-theme the browser's preference applies; the :not() keeps an explicit light choice winning. */
   @media (prefers-color-scheme: dark) {
     :root:not([data-theme="light"]) {
       /* the same values as the dark block above */
       color-scheme: dark;
     }
   }
   }
   ```

   (Inside the layer, indent the three blocks by two spaces; the tests read them that way.)

   Light holds every token. The dark block, and the media block, hold every colour and the two
   shadows, and nothing else. The code-colour tokens have the same values in both modes. The first
   selector also names `[data-theme]`, so a story, or a product, can draw a light and a dark pane
   side by side on any element.
3. **Write literal values.** Never `var()`. A colour is `#rrggbb`; only `--dc-color-backdrop` may be
   `rgb(r g b / a)`. Colours are written in theme files and nowhere else.
4. **Match the two files.** The `.css` and the `.ts` carry the same numbers, and the tests hold one to the other.
5. **Choose the fonts.** Set `--dc-font-body`, `--dc-font-heading` and `--dc-font-mono`, and put
   the faces they name in `<name>-fonts.css`. A theme that uses system fonts needs no fonts file.
6. **Check it.** Add the theme to the `THEMES` list in `test/themes.test.ts` (and to the lists in
   `test/base-media.test.ts` and `src/button/button.test.tsx`, which run their own checks over every
   theme), then run `pnpm test`.
7. **Add it to Storybook.** Add it to `.storybook/themes.ts` and to `src/foundations.stories.tsx`,
   so the stories can switch to it. Run `pnpm storybook` and look at it in both modes.

## What `pnpm test` checks

For every theme, in light and dark:

- **Completeness.** Every token is set, in the right blocks, and nothing else is.
- **Agreement.** The CSS matches the TypeScript value for value, and the media block equals the
  explicit dark block.
- **Literals.** No value uses `var()`, and each block declares its `color-scheme`.
- **Contrast.** Text pairs (the text on each surface and on each tone's fill and soft background)
  reach at least 4.5:1, and control borders and the focus ring reach at least 3:1.
- **Palette.** The five chart colours stay inside a lightness band, are saturated enough to read as
  colours, and stay clearly apart from their neighbours, including as someone with protan or deutan
  colour vision sees them. The five map steps rise evenly, and the first stays apart from a shape
  with no data.
- **No stray colours.** A separate test fails if a stylesheet outside `themes/` writes a colour
  literal. System colour keywords (`CanvasText`, `Highlight`) used for forced colours are the
  exception, because they are keywords, not values.

A failure names the token and the mode, so a fix is a one-value change.

## Using a theme

Import `base.css`, one theme, and its fonts file. [The README](../README.md#styles) shows the exact
lines. A theme applies to `<html>`, and to any element that carries `data-theme`.

**Light and dark.** With no `data-theme` attribute the browser's preference decides. Set
`data-theme="light"` or `data-theme="dark"` on `<html>` to choose explicitly; the explicit choice
wins in both directions. Changing the attribute at runtime recolours everything, charts and maps
included, with no re-render, because no component resolves a colour in JavaScript.

## Other settings a theme can leave alone

`base.css` sets two things for every theme, so a theme need not repeat them: under
`prefers-reduced-motion: reduce` the motion tokens become `0ms`, and under `(pointer: coarse)` the
small and medium control heights grow to `--dc-touch-target`. They sit in `dc.adapt`, after `dc.theme`,
so they apply on top of any theme. A product's own unlayered rule for those tokens still wins, and the
product then answers for touch targets and motion; see [styling options](styling-options.md#cascade-layers).
