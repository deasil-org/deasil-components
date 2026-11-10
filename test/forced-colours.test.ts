import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { declarations, rules, splitForced, tokens, weight } from "./forced-css.ts";

// Windows forced colours drop shadows and backgrounds and replace colours, so
// each state that is drawn only with those needs a border or outline in a
// system colour. These are text-level checks; the browser suite looks at the
// result with forced colours switched on.
const ROOT = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

const forcedBlock = (css: string) => splitForced(css).forced;
const forced = (path: string) => forcedBlock(read(path));

/** The value each rule that lists exactly `selector` gives `property`, last one last. */
function values(css: string, selector: string, property: string): string[] {
  return rules(css)
    .filter((rule) => rule.selectors.includes(selector))
    .flatMap((rule) => declarations(rule).get(property) ?? []);
}

function expectForced(path: string, selector: string, property: string, pattern: RegExp) {
  const found = values(forced(path), selector, property);
  expect(found.length, `${selector} { ${property} } in ${path}`).toBeGreaterThan(0);
  expect(found.at(-1)).toMatch(pattern);
}

function files(dir: string, pattern: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path, pattern) : pattern.test(name) ? [path] : [];
  });
}

describe("forced colours: the helpers", () => {
  it("find a rule inside the block, and nothing outside it", () => {
    const css = ".a { color: red; }\n@media (forced-colors: active) {\n  .b, .c { border: 1px solid CanvasText; }\n}";
    expect(values(forcedBlock(css), ".c", "border")).toEqual(["1px solid CanvasText"]);
    expect(values(forcedBlock(css), ".a", "color")).toEqual([]);
  });
});

describe("forced colours: no rule outweighed by an unforced one", () => {
  // A forced rule is dead if an unforced rule for the same property is stronger and
  // asks for the same element and a more particular state (the invalid checked box
  // bug). Each such unforced rule needs a forced rule at least as strong that covers it.
  const PROPERTIES = new Map([
    ["background", "background"],
    ["background-color", "background"],
    ["color", "color"],
    ["border-color", "border-color"],
    ["border-style", "border-style"],
    ["border-width", "border-width"],
    ["border", "border"],
    ["outline-color", "outline-color"],
  ]);
  // Every stylesheet there is.
  const sheets = [...files(join(ROOT, "src"), /.css$/), join(ROOT, "styles", "base.css")].map((path) => [
    relative(ROOT, path).replaceAll("\\", "/"),
    path,
  ]);

  it("finds the unforced rule that would win, and accepts a forced rule that covers it", () => {
    const css = `.a[x] .b { background: red; }
.a[x][y] .b { background: blue; }
@media (forced-colors: active) {
  .a[x] .b { background: Highlight; }
}`;
    expect(problems(css)).toEqual([".a[x] .b { background } loses to .a[x][y] .b"]);
    expect(problems(css.replace("}\n}", "}\n  .a[x][y] .b { background: Highlight; }\n}"))).toEqual([]);
  });

  const lastCompound = (selector: string) => selector.split(/[\s>+~]+/).at(-1) ?? "";
  /** Whether `narrow` matches only elements `wide` matches: the same last compound, and every token of `wide` present. */
  function covers(narrow: string, wide: string): boolean {
    const last = tokens(lastCompound(narrow));
    if (![...tokens(lastCompound(wide))].every((token) => last.has(token))) return false;
    const all = tokens(narrow);
    return [...tokens(wide)].every((token) => all.has(token));
  }

  function problems(css: string): string[] {
    const { forced: forcedCss, unforced } = splitForced(css);
    const forcedRules = rules(forcedCss).flatMap((rule) =>
      rule.selectors.map((selector) => ({ selector, declared: declarations(rule) })),
    );
    const normal = rules(unforced).flatMap((rule) =>
      rule.selectors.map((selector) => ({ selector, declared: declarations(rule) })),
    );
    const found = new Set<string>();
    for (const each of forcedRules) {
      for (const [name] of each.declared) {
        const property = PROPERTIES.get(name);
        if (!property) continue;
        for (const other of normal) {
          if (![...other.declared.keys()].some((key) => PROPERTIES.get(key) === property)) continue;
          if (weight(other.selector) <= weight(each.selector)) continue;
          // The same element: the last compound matches, and it asks for no less than the forced one.
          if (!covers(other.selector, each.selector)) continue;
          // Giving the same value as the forced rule loses nothing.
          if (other.declared.get(name) === each.declared.get(name)) continue;
          const covered = forcedRules.some(
            (cover) =>
              [...cover.declared.keys()].some((key) => PROPERTIES.get(key) === property) &&
              weight(cover.selector) >= weight(other.selector) &&
              covers(cover.selector, other.selector),
          );
          if (!covered) found.add(`${each.selector} { ${property} } loses to ${other.selector}`);
        }
      }
    }
    return [...found];
  }

  it.each(sheets)("%s", (_name, path) => {
    expect(problems(readFileSync(path!, "utf8"))).toEqual([]);
  });
});

describe("forced colours: system colours need no opt-out", () => {
  it("never switches forced-color-adjust off in the controls' rules, which would let a theme colour back in, the focus ring included", () => {
    const offenders = files(join(ROOT, "src"), /\.css$/)
      .map((path) => relative(ROOT, path).replaceAll("\\", "/"))
      .filter((path) => /forced-color-adjust:\s*none/.test(forced(path)));
    expect(offenders).toEqual([]);
  });
});

describe("forced colours: focus", () => {
  it("draws the base focus ring with an outline in Highlight", () => {
    expect(read("styles/base.css")).toMatch(/\.dc-focus-ring\[data-focus-visible\]\s*\{[^}]*outline:/);
    expectForced("styles/base.css", ".dc-focus-ring[data-focus-visible]", "outline-color", /^Highlight$/);
  });

  it("never draws a focus ring with a shadow in any component", () => {
    const shadowed = files(join(ROOT, "src"), /\.css$/).flatMap((path) =>
      rules(readFileSync(path, "utf8"))
        .filter((rule) => rule.selectors.some((s) => /focus/.test(s)) && /box-shadow/.test(rule.body))
        .map(() => relative(ROOT, path)),
    );
    expect(shadowed).toEqual([]);
  });
});

describe("forced colours: buttons and links", () => {
  const BUTTON = "src/button/button.css";

  it("keeps a boundary on every solid, soft, outlined and plain button", () => {
    expectForced(BUTTON, ".dc-button[data-variant][data-tone]", "border-color", /^ButtonText$/);
  });

  it("shows hover and press with Highlight, which plain buttons otherwise lose with their fill", () => {
    expectForced(
      BUTTON,
      ".dc-button[data-variant][data-tone]:is([data-hovered], [data-pressed])",
      "border-color",
      /^Highlight$/,
    );
  });

  it("greys a disabled button, with a selector that beats every tone", () => {
    const selector = ".dc-button[data-disabled][data-variant][data-tone]";
    expectForced(BUTTON, selector, "color", /^GrayText$/);
    expectForced(BUTTON, selector, "border-color", /^GrayText$/);
    expect(weight(selector)).toBeGreaterThan(weight('.dc-button[data-variant="solid"][data-tone="accent"]'));
  });

  it("draws links in LinkText and a disabled link in GrayText", () => {
    expectForced("src/button/link.css", ".dc-link[data-tone]", "color", /^LinkText$/);
    expectForced("src/button/link.css", ".dc-link[data-tone][data-disabled]", "color", /^GrayText$/);
  });
});

describe("forced colours: toggles", () => {
  const TOGGLE = "src/button/toggle-button.css";

  it("draws a chosen toggle in Highlight and HighlightText, whatever its tone, without the inset ring", () => {
    const selector = ".dc-toggle-button[data-tone][data-selected]";
    expectForced(TOGGLE, selector, "background", /^Highlight$/);
    expectForced(TOGGLE, selector, "color", /^HighlightText$/);
    expectForced(TOGGLE, selector, "box-shadow", /^none$/);
    expectForced(TOGGLE, selector, "border-color", /^HighlightText$/);
    // The button rules for hover are one attribute stronger, so the pair says so again.
    expectForced(
      TOGGLE,
      ".dc-toggle-button[data-tone][data-selected]:is([data-hovered], [data-pressed])",
      "border-color",
      /^HighlightText$/,
    );
  });

  it("gives a chosen toggle in a group the same pair, and a border in place of the ring", () => {
    const selector = ".dc-toggle-button[data-grouped][data-selected]";
    expectForced(TOGGLE, selector, "background", /^Highlight$/);
    expectForced(TOGGLE, selector, "color", /^HighlightText$/);
    expectForced(TOGGLE, selector, "border-color", /^HighlightText$/);
    expectForced(TOGGLE, selector, "box-shadow", /^none$/);
    expectForced(TOGGLE, ".dc-toggle-button[data-grouped]", "border", /^[^;]*solid transparent$/);
  });

  it("outbids the hover and press rules of the chosen pair", () => {
    const selector = ".dc-toggle-button[data-tone][data-selected]:is([data-hovered], [data-pressed])";
    expectForced(TOGGLE, selector, "background", /^Highlight$/);
    expectForced(
      TOGGLE,
      ".dc-toggle-button[data-grouped][data-selected]:is([data-hovered], [data-pressed])",
      "box-shadow",
      /^none$/,
    );
  });

  it("tells a chosen disabled standalone toggle from an unchosen one with a double border", () => {
    const selector = ".dc-toggle-button[data-selected][data-disabled][data-tone]";
    expectForced(TOGGLE, selector, "border-style", /^double$/);
    expectForced(TOGGLE, selector, "border-width", /^calc\(3 \* var\(--dc-border-width\)\)$/);
    expectForced("src/button/button.css", ".dc-button[data-disabled][data-variant][data-tone]", "border-color", /^GrayText$/);
  });

  it("greys a disabled toggle", () => {
    expectForced(TOGGLE, ".dc-toggle-button[data-selected][data-disabled][data-tone]", "color", /^GrayText$/);
    expectForced(TOGGLE, ".dc-toggle-button[data-selected][data-disabled][data-tone]", "background", /^Canvas$/);
    expectForced(TOGGLE, ".dc-toggle-button[data-grouped][data-selected][data-disabled]", "color", /^GrayText$/);
    expectForced(TOGGLE, ".dc-toggle-button[data-grouped][data-disabled]", "color", /^GrayText$/);
  });

  it("gives the chosen segmented link the same pair and a border", () => {
    const selector = '.dc-segmented-item[aria-current="page"]';
    const path = "src/button/segmented-links.css";
    expectForced(path, selector, "background", /^Highlight$/);
    expectForced(path, selector, "color", /^HighlightText$/);
    expectForced(path, selector, "border-color", /^HighlightText$/);
    expectForced(path, selector, "box-shadow", /^none$/);
  });
});

describe("forced colours: fields", () => {
  const FIELD = "src/shared/field.css";
  const TEXT = "src/text-field/text-field.css";

  it("keeps the field's boundary and shows hover, focus and open with Highlight", () => {
    expectForced(FIELD, ".dc-field-group[data-hovered]", "border-color", /^Highlight$/);
    expectForced(FIELD, ".dc-field-group[data-focus-within]", "border-color", /^Highlight$/);
    expectForced(FIELD, ".dc-field-group[data-focus-within]", "outline-color", /^Highlight$/);
    expectForced("src/select/select.css", ".dc-field[data-open] .dc-field-group", "border-color", /^Highlight$/);
  });

  it("draws an invalid field with a dashed border, so it is not colour alone", () => {
    expectForced(FIELD, ".dc-field-group[data-invalid]", "border-style", /^dashed$/);
    expectForced(FIELD, ".dc-field-group[data-invalid]:not([data-focus-within])", "outline", /^calc\(2 \* var\(--dc-border-width\)\) dashed ButtonText$/);
    expectForced(FIELD, ".dc-field-group[data-invalid]:not([data-focus-within])", "outline-offset", /^calc\(-3 \* var\(--dc-border-width\)\)$/);
  });

  it("greys a disabled field and its text", () => {
    expectForced(FIELD, ".dc-field-group[data-disabled]", "border-color", /^GrayText$/);
    expectForced(FIELD, ".dc-field-group[data-disabled]", "color", /^GrayText$/);
    expectForced(FIELD, ".dc-field-group[data-disabled]", "opacity", /^1$/);
  });

  it("shows the clear and step buttons' hover and a disabled stepper", () => {
    expectForced(TEXT, ".dc-field-clear[data-hovered]", "background", /^Highlight$/);
    expectForced(TEXT, ".dc-field-stepper[data-hovered]", "color", /^HighlightText$/);
    expectForced(TEXT, ".dc-field-stepper[data-disabled]", "color", /^GrayText$/);
    expectForced(TEXT, ".dc-field-steppers", "border-inline-start-color", /^ButtonText$/);
  });

  it("shows the combo box button's hover", () => {
    expectForced("src/select/select.css", ".dc-combobox-button[data-hovered]", "background", /^Highlight$/);
  });
});

describe("forced colours: checkbox, radio and switch", () => {
  const CHECK = "src/check/check.css";

  it("tells checked and indeterminate from unchecked with Highlight, the mark following currentColor", () => {
    for (const state of ["selected", "indeterminate"]) {
      const selector = `.dc-checkbox[data-${state}] .dc-checkbox-box`;
      expectForced(CHECK, selector, "background", /^Highlight$/);
      expectForced(CHECK, selector, "color", /^HighlightText$/);
      expectForced(CHECK, selector, "border-color", /^Highlight$/);
    }
  });

  it("keeps the unchecked box's border in ButtonText and shows hover with Highlight", () => {
    expectForced(CHECK, ".dc-checkbox .dc-checkbox-box", "border-color", /^ButtonText$/);
    expectForced(CHECK, ".dc-radio .dc-radio-dot", "border-color", /^ButtonText$/);
    expectForced(CHECK, ".dc-checkbox[data-hovered] .dc-checkbox-box", "border-color", /^Highlight$/);
    expectForced(CHECK, ".dc-radio[data-hovered] .dc-radio-dot", "border-color", /^Highlight$/);
  });

  it("draws the chosen radio as a thick Highlight ring round Canvas", () => {
    const selector = ".dc-radio[data-selected] .dc-radio-dot";
    expectForced(CHECK, selector, "border-color", /^Highlight$/);
    expectForced(CHECK, selector, "background", /^Canvas$/);
  });

  it("draws an invalid box and radio with a dashed border, and dashes twice as wide inside it as an outline", () => {
    for (const selector of [".dc-checkbox[data-invalid] .dc-checkbox-box", ".dc-radio[data-invalid] .dc-radio-dot"]) {
      expectForced(CHECK, selector, "border-style", /^dashed$/);
      expectForced(CHECK, selector, "border-color", /^ButtonText$/);
      const unfocused = selector.replace("] .", "]:not([data-focus-visible]) .");
      expectForced(CHECK, unfocused, "outline", /^calc\(2 \* var\(--dc-border-width\)\) dashed ButtonText$/);
      expectForced(CHECK, unfocused, "outline-offset", /^calc\(-[\d.]+ \* var\(--dc-border-width\)\)$/);
    }
    expectForced(CHECK, ".dc-radio[data-pressed] .dc-radio-dot", "border-color", /^Highlight$/);
  });

  it("keeps the chosen pair on an invalid chosen or indeterminate box, with dashes in the mark's colour over the fill", () => {
    for (const state of ["selected", "indeterminate"]) {
      const selector = `.dc-checkbox[data-invalid][data-${state}] .dc-checkbox-box`;
      expectForced(CHECK, selector, "background", /^Highlight$/);
      expectForced(CHECK, selector, "color", /^HighlightText$/);
      expectForced(CHECK, selector, "border-color", /^HighlightText$/);
      expectForced(CHECK, selector, "border-style", /^dashed$/);
    }
  });

  it("changes no box's size when it is invalid: no border width, padding or margin in the invalid rules", () => {
    const SIZE = /^(border|border-(block|inline)(-(start|end))?|border-.*-width|border-width|padding.*|margin.*|inline-size|block-size|width|height|min-.*|max-.*)$/;
    const invalid = (path: string) =>
      rules(forced(path))
        .filter((rule) => rule.selectors.some((selector) => selector.includes("[data-invalid]")))
        .flatMap((rule) => rule.selectors.map((selector) => ({ selector, declared: declarations(rule) })));
    const offenders = ["src/check/check.css", "src/shared/field.css"].flatMap((path) =>
      invalid(path).flatMap(({ selector, declared }) =>
        [...declared.keys()].filter((name) => SIZE.test(name)).map((name) => `${selector} { ${name} }`),
      ),
    );
    // A chosen invalid radio restates the thick ring it already has, at the same width.
    expect(offenders).toEqual([".dc-radio[data-invalid][data-selected] .dc-radio-dot { border-width }"]);
    expectForced("src/check/check.css", ".dc-radio[data-invalid][data-selected] .dc-radio-dot", "border-width", /^var\(--dc-space-1\)$/);
    expect(read("src/check/check.css")).toMatch(/\.dc-radio\[data-selected\] \.dc-radio-dot \{[^}]*border: var\(--dc-space-1\) solid/);
  });

  it("keeps a chosen invalid radio's thick ring, dashed", () => {
    const selector = ".dc-radio[data-invalid][data-selected] .dc-radio-dot";
    expectForced(CHECK, selector, "border-color", /^Highlight$/);
    expectForced(CHECK, selector, "border-style", /^dashed$/);
    expectForced(CHECK, selector, "border-width", /^var\(--dc-space-1\)$/);
  });

  it("greys a disabled control, its box and its label", () => {
    expectForced(CHECK, ".dc-checkbox[data-disabled]", "color", /^GrayText$/);
    expectForced(CHECK, ".dc-checkbox[data-disabled] .dc-checkbox-box", "border-color", /^GrayText$/);
    expectForced(CHECK, ".dc-radio[data-disabled] .dc-radio-dot", "border-color", /^GrayText$/);
    expectForced(CHECK, ".dc-switch[data-disabled]", "color", /^GrayText$/);
    expectForced(CHECK, ".dc-switch[data-disabled] .dc-switch-track", "border-color", /^GrayText$/);
    expectForced(CHECK, ".dc-checkbox[data-disabled]", "opacity", /^1$/);
  });

  it("draws the switch track with a border, off as Canvas with a ButtonText thumb", () => {
    for (const selector of [
      ".dc-switch:not([data-selected]) .dc-switch-track",
      ".dc-switch[data-hovered]:not([data-selected]) .dc-switch-track",
    ]) {
      expectForced(CHECK, selector, "background", /^Canvas$/);
      expectForced(CHECK, selector, "border-color", /^ButtonText$/);
    }
    expectForced(CHECK, ".dc-switch .dc-switch-track", "border", /^[^;]*solid ButtonText$/);
    expectForced(CHECK, ".dc-switch:not([data-selected]) .dc-switch-thumb", "background", /^ButtonText$/);
  });

  it("draws the switch on as a Highlight track with a HighlightText thumb, whatever the hover", () => {
    for (const state of ["", "[data-hovered]", "[data-pressed]"]) {
      const selector = `.dc-switch[data-selected]${state} .dc-switch-track`;
      expectForced(CHECK, selector, "background", /^Highlight$/);
      expectForced(CHECK, selector, "border-color", /^Highlight$/);
    }
    expectForced(CHECK, ".dc-switch[data-selected] .dc-switch-thumb", "background", /^HighlightText$/);
  });
});

describe("forced colours: options", () => {
  const OPTION = "src/select/option.css";

  it("draws a chosen option in Highlight and HighlightText, focused or not", () => {
    expectForced(OPTION, ".dc-option[data-selected]", "background", /^Highlight$/);
    expectForced(OPTION, ".dc-option[data-selected]", "color", /^HighlightText$/);
    expectForced(OPTION, ".dc-option[data-selected] .dc-option-description", "color", /^inherit$/);
  });

  it("greys a disabled option, even a chosen one", () => {
    expectForced(OPTION, ".dc-option[data-disabled]", "color", /^GrayText$/);
    expectForced(OPTION, ".dc-option[data-selected][data-disabled]", "color", /^GrayText$/);
    expectForced(OPTION, ".dc-option[data-selected][data-disabled]", "background", /^Canvas$/);
  });

  it("draws the standalone list's edge and focus ring in system colours", () => {
    expectForced("src/list-box/list-box.css", ".dc-listbox-standalone", "border-color", /^CanvasText$/);
    expectForced("src/list-box/list-box.css", ".dc-listbox-standalone[data-focus-visible]", "outline-color", /^Highlight$/);
  });
});

describe("forced colours: popover and sheet", () => {
  const CSS = "src/shared/responsive-overlay.css";

  it("draws the edge of the popover and sheet with a border, and the handle in CanvasText", () => {
    expectForced(CSS, ".dc-popover", "border", /^[^;]*solid CanvasText$/);
    expectForced(CSS, ".dc-sheet", "border", /^[^;]*solid CanvasText$/);
    expectForced(CSS, ".dc-sheet-handle", "background", /^CanvasText$/);
  });
});

describe("forced colours: form messages", () => {
  const FORM = "src/form/form.css";

  it("tells the tones apart by the weight of the border, not by colour or fill", () => {
    expectForced(FORM, '.dc-form-message[data-tone="danger"]', "border", /^calc\(3 \* var\(--dc-border-width\)\) double CanvasText$/);
    expectForced(FORM, '.dc-form-message[data-tone="success"]', "border", /^var\(--dc-border-width\) solid CanvasText$/);
  });

  it("keeps the link in the message visible", () => {
    expectForced(FORM, ".dc-form-message-link", "color", /^LinkText$/);
    expectForced(FORM, ".dc-form-message-link:focus-visible", "outline-color", /^Highlight$/);
  });
});

describe("forced colours: menu", () => {
  const MENU = "src/menu/menu.css";

  it("greys a disabled danger item, with a selector as strong as the one that colours it", () => {
    const disabled = '.dc-menu-item.dc-option[data-tone="danger"][data-disabled]';
    expectForced(MENU, disabled, "color", /^GrayText$/);
    expectForced(MENU, disabled, "background", /^Canvas$/);
    expect(weight(disabled)).toBeGreaterThanOrEqual(weight('.dc-menu-item.dc-option[data-tone="danger"][data-focused]'));
    // Below the highlighted danger rules in the file, so a disabled item that is hovered stays grey.
    const block = forced(MENU);
    expect(block.indexOf(disabled)).toBeGreaterThan(block.indexOf('[data-tone="danger"][data-focused]'));
  });

  it("draws a chosen item in Highlight and HighlightText, danger or not", () => {
    expectForced(MENU, '.dc-menu-item.dc-option[data-tone="danger"][data-selected]', "background", /^Highlight$/);
    expectForced(MENU, '.dc-menu-item.dc-option[data-tone="danger"][data-selected]', "color", /^HighlightText$/);
  });
});
