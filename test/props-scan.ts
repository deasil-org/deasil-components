// Finds the string unions behind the `variant`, `tone` and `size` props in
// source text, for props-guard.test.ts. A prop whose type cannot be read is an
// error, so a new union can never be skipped silently.

export type PropName = "variant" | "tone" | "size";
export type FoundProp = { name: PropName; values: string[] };

const PRIMITIVES = new Set(["number", "string", "boolean"]);
const SKIPPED = new Set(["undefined", "null"]);

/** The type text that starts at `start`, up to the `;`, `,`, `}` or `)` that ends it. */
function readType(text: string, start: number): string {
  let out = "";
  let quote = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i]!;
    if (ch === '"') quote = !quote;
    if (!quote) {
      if (ch === ";" || ch === "," || ch === "}" || ch === ")") break;
      if (ch === "\n") {
        const rest = text.slice(i + 1).trimStart();
        const trimmed = out.trim();
        if (trimmed !== "" && !trimmed.endsWith("|") && !rest.startsWith("|")) break;
      }
    }
    out += ch;
  }
  return out.trim();
}

/** Every `type X = ...` in the sources, exported or not, resolved to its string values. */
export function collectAliases(sources: string[]): Map<string, string[]> {
  const raw = new Map<string, string>();
  for (const source of sources) {
    for (const m of source.matchAll(/(?:^|\n)\s*(?:export\s+)?type\s+(\w+)\s*=/g)) {
      raw.set(m[1]!, readType(source, m.index! + m[0].length));
    }
  }
  const resolved = new Map<string, string[]>();
  const resolve = (name: string, trail: string[]): string[] | null => {
    if (resolved.has(name)) return resolved.get(name)!;
    const body = raw.get(name);
    if (body === undefined || trail.includes(name)) return null;
    const values = valuesOf(body, (alias) => resolve(alias, [...trail, name]));
    if (values) resolved.set(name, values);
    return values;
  };
  for (const name of raw.keys()) resolve(name, []);
  return resolved;
}

/** The string values of a union, or null when a part of it cannot be read. */
function valuesOf(type: string, alias: (name: string) => string[] | null): string[] | null {
  const values: string[] = [];
  for (const part of type.split("|").map((p) => p.trim())) {
    if (part === "" || SKIPPED.has(part) || PRIMITIVES.has(part)) continue;
    const quoted = /^"([^"]*)"$/.exec(part);
    if (quoted) {
      values.push(quoted[1]!);
      continue;
    }
    if (/^\w+$/.test(part)) {
      const inner = alias(part);
      if (inner === null) return null;
      values.push(...inner);
      continue;
    }
    return null;
  }
  return values;
}

/** The `variant`, `tone` and `size` props declared in one source, with their values. Throws on one it cannot read. */
export function findProps(source: string, aliases: Map<string, string[]>): FoundProp[] {
  const found: FoundProp[] = [];
  for (const m of source.matchAll(/(?<![\w$.-])(variant|tone|size)\??\s*:/g)) {
    const name = m[1] as PropName;
    const type = readType(source, m.index! + m[0].length);
    // A value in an object literal, such as `size: cell.size`, is not a type: types start with a quote, a pipe or a capital.
    if (/^[a-z$_]/.test(type) && !PRIMITIVES.has(type)) continue;
    const values = valuesOf(type, (alias) => aliases.get(alias) ?? null);
    if (values === null) throw new Error(`Cannot read the type of "${name}": ${type}`);
    // A bare primitive, such as `size: number`, is not a union of values.
    if (values.length === 0) {
      const onlyPrimitives = type.split("|").every((p) => PRIMITIVES.has(p.trim()) || SKIPPED.has(p.trim()));
      if (onlyPrimitives) continue;
      throw new Error(`The type of "${name}" has no values: ${type}`);
    }
    found.push({ name, values });
  }
  return found;
}
