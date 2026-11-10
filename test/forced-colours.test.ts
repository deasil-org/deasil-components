import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

// Windows forced colours drop shadows and backgrounds and replace colours, so
// each state that is drawn only with those needs a border or outline in a
// system colour. These are text-level checks; the browser suite looks at the
// result with forced colours switched on.
const ROOT = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");

/** Everything inside every `@media (forced-colors: active)` block of a stylesheet. */
function forcedBlock(css: string): string {
  let out = "";
  let from = 0;
  for (;;) {
    const at = css.indexOf("@media (forced-colors: active)", from);
    if (at === -1) return out;
    const open = css.indexOf("{", at);
    let depth = 1;
    let i = open + 1;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
    }
    out += css.slice(open + 1, i - 1) + "\n";
    from = i;
  }
}

type Rule = { selectors: string[]; body: string };

function rules(css: string): Rule[] {
  const found: Rule[] = [];
  for (const match of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    found.push({
      selectors: match[1]!.split(/,(?![^(]*\))/).map((s) => s.trim().replace(/\s+/g, " ")),
      body: match[2]!,
    });
  }
  return found;
}

/** The value each rule that lists exactly `selector` gives `property`, last one last. */
function values(css: string, selector: string, property: string): string[] {
  return rules(css)
    .filter((rule) => rule.selectors.includes(selector))
    .flatMap((rule) =>
      [...rule.body.matchAll(new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`, "g"))].map((m) => m[1]!.trim()),
    );
}

const forced = (path: string) => forcedBlock(read(path));
const weight = (selector: string) => (selector.match(/\.[\w-]+|\[[^\]]+\]|:not\(/g) ?? []).length;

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
    expectForced(TOGGLE, selector, "forced-color-adjust", /^none$/);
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
      expectForced(CHECK, selector, "forced-color-adjust", /^none$/);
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
    expectForced(CHECK, selector, "forced-color-adjust", /^none$/);
  });

  it("draws an invalid box and radio with a dashed border", () => {
    expectForced(CHECK, ".dc-checkbox[data-invalid] .dc-checkbox-box", "border-style", /^dashed$/);
    expectForced(CHECK, ".dc-radio[data-invalid] .dc-radio-dot", "border-style", /^dashed$/);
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
    expectForced(CHECK, ".dc-switch-thumb", "forced-color-adjust", /^none$/);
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
    expectForced(OPTION, ".dc-option[data-selected]", "forced-color-adjust", /^none$/);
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
    expectForced(FORM, '.dc-form-message[data-tone="danger"]', "border", /^calc\(2 \* var\(--dc-border-width\)\) solid CanvasText$/);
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
    expect(weight(disabled)).toBeGreaterThan(weight('.dc-menu-item.dc-option[data-tone="danger"][data-focused]') - 1);
    // Below the highlighted danger rules in the file, so a disabled item that is hovered stays grey.
    const block = forced(MENU);
    expect(block.indexOf(disabled)).toBeGreaterThan(block.indexOf('[data-tone="danger"][data-focused]'));
  });

  it("draws a chosen item in Highlight and HighlightText, danger or not", () => {
    expectForced(MENU, '.dc-menu-item.dc-option[data-tone="danger"][data-selected]', "background", /^Highlight$/);
    expectForced(MENU, '.dc-menu-item.dc-option[data-tone="danger"][data-selected]', "color", /^HighlightText$/);
  });
});
