// Reads a stylesheet's forced-colours blocks for the tests that look at them.

/** The stylesheet with comments blanked, keeping line numbers. */
export function withoutComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ""));
}

const QUERY = "@media (forced-colors: active)";

/** Splits a stylesheet into what is inside forced-colours blocks and what is outside them. */
export function splitForced(css: string): { forced: string; unforced: string } {
  let forced = "";
  let unforced = "";
  let from = 0;
  for (;;) {
    const at = css.indexOf(QUERY, from);
    if (at === -1) break;
    unforced += css.slice(from, at);
    const open = css.indexOf("{", at);
    let depth = 1;
    let i = open + 1;
    for (; i < css.length && depth > 0; i++) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
    }
    forced += css.slice(open + 1, i - 1) + "\n";
    from = i;
  }
  unforced += css.slice(from);
  return { forced, unforced };
}

export type Rule = { selectors: string[]; body: string };

export function rules(css: string): Rule[] {
  const found: Rule[] = [];
  for (const match of withoutComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    found.push({
      selectors: match[1]!.split(/,(?![^(]*\))/).map((s) => s.trim().replace(/\s+/g, " ")),
      body: match[2]!,
    });
  }
  return found;
}

export function declarations(rule: Rule): Map<string, string> {
  const map = new Map<string, string>();
  for (const match of rule.body.matchAll(/(?:^|[;\s])([\w-]+):\s*([^;]+);/g)) map.set(match[1]!, match[2]!.trim());
  return map;
}

/** Classes, attributes and `:not(`, counted as the weight of a selector; `:is()` counts its strongest argument. */
export function weight(selector: string): number {
  let rest = selector;
  let extra = 0;
  for (const match of selector.matchAll(/:is\(([^)]*)\)/g)) {
    extra += Math.max(...match[1]!.split(",").map((part) => weight(part.trim())));
    rest = rest.replace(match[0], "");
  }
  return (rest.match(/\.[\w-]+|\[[^\]]+\]|:not\(/g) ?? []).length + extra;
}

/** The attribute names, classes and negations a selector asks for, ignoring attribute values. */
export function tokens(selector: string): Set<string> {
  const found = new Set<string>();
  for (const match of selector.matchAll(/\.[\w-]+|\[[\w-]+|:not\([^)]*\)/g)) found.add(match[0]);
  return found;
}
