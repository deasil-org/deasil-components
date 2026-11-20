/**
 * The ids an `aria-describedby` or `aria-labelledby` lists, in order, without
 * the missing ones; undefined when none is left, so the attribute is left out.
 */
export function joinIds(...ids: (string | false | null | undefined)[]): string | undefined {
  return ids.filter(Boolean).join(" ") || undefined;
}
