import { useLocale } from "react-aria-components";
import { formatNumber } from "./format.ts";
import { type Language, STRINGS, type StringKey } from "./strings.ts";

function languageOf(locale: string): Language {
  const subtag = locale.split("-")[0]?.toLowerCase() ?? "";
  return Object.hasOwn(STRINGS, subtag) ? (subtag as Language) : "en";
}

/**
 * The library's own words for the active locale. Numbers passed as values are
 * formatted for the locale; strings go in unchanged; a placeholder with no
 * value stays as written.
 */
export function useStrings(
  overrides?: Partial<Record<StringKey, string>>,
): (key: StringKey, values?: Record<string, string | number>) => string {
  const { locale } = useLocale();
  const table = STRINGS[languageOf(locale)];
  return (key, values) => {
    const template = overrides?.[key] ?? table[key];
    if (!values) return template;
    return template.replace(/\{(\w+)\}/g, (match, name: string) => {
      const value = values[name];
      if (value === undefined) return match;
      return typeof value === "number" ? formatNumber(value, locale) : value;
    });
  };
}
