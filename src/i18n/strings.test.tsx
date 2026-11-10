import { render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { formatNumber } from "./format.ts";
import { STRINGS, type StringKey } from "./strings.ts";
import { useStrings } from "./use-strings.ts";

const LANGUAGES = ["fr", "es", "pt", "de"] as const;
type Foreign = (typeof LANGUAGES)[number];
const KEYS = Object.keys(STRINGS.en) as StringKey[];

// Words that really are the same in the other language. Each needs a reason.
const SAME_AS_ENGLISH: Record<Foreign, Partial<Record<StringKey, string>>> = {
  fr: {
    mapRegion: "Only placeholders and commas, written the same",
    menu: "Menu is the French word too",
    date: "Date is the French word too",
    actions: "Actions is the French word too",
    confirmation: "Confirmation is the French word too",
  },
  es: { mapRegion: "Only placeholders and commas, written the same", tooltipRows: "Only placeholders and a colon, written the same" },
  pt: { menu: "Menu is the Portuguese word too", mapRegion: "Only placeholders and commas, written the same", tooltipRows: "Only placeholders and a colon, written the same" },
  de: { mapRegionColumn: "Region is the German word too", mapRegion: "Only placeholders and commas, written the same", optional: "Optional is the German word too", tooltipRows: "Only placeholders and a colon, written the same" },
};

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("STRINGS", () => {
  it("every language has every key", () => {
    for (const lang of LANGUAGES) {
      expect(Object.keys(STRINGS[lang]).sort()).toEqual([...KEYS].sort());
    }
  });

  it("no string is empty or untranslated", () => {
    for (const lang of LANGUAGES) {
      for (const key of KEYS) {
        const value = STRINGS[lang][key];
        expect(value.trim(), `${lang}.${key}`).not.toBe("");
        if (value === STRINGS.en[key]) {
          expect(SAME_AS_ENGLISH[lang][key], `${lang}.${key} equals English`).toBeTruthy();
        }
      }
    }
  });

  it("allow-listed entries really equal English", () => {
    for (const lang of LANGUAGES) {
      for (const key of Object.keys(SAME_AS_ENGLISH[lang]) as StringKey[]) {
        expect(STRINGS[lang][key]).toBe(STRINGS.en[key]);
      }
    }
  });

  it("placeholders match English", () => {
    for (const lang of LANGUAGES) {
      for (const key of KEYS) {
        expect(placeholders(STRINGS[lang][key]), `${lang}.${key}`).toEqual(
          placeholders(STRINGS.en[key]),
        );
      }
    }
  });
});

function Probe({ overrides }: { overrides?: Partial<Record<StringKey, string>> }) {
  const t = useStrings(overrides);
  return (
    <p>
      <span data-testid="close">{t("close")}</span>
      <span data-testid="page">{t("pageOf", { page: 1234, pages: "x" })}</span>
      <span data-testid="missing">{t("characterCount", { count: 3 })}</span>
    </p>
  );
}

const renderIn = (locale: string, overrides?: Partial<Record<StringKey, string>>) =>
  render(
    <I18nProvider locale={locale}>
      <Probe overrides={overrides} />
    </I18nProvider>,
  );

describe("useStrings", () => {
  it("falls back to English for an unknown locale", () => {
    renderIn("ja-JP");
    expect(screen.getByTestId("close")).toHaveTextContent("Close");
  });

  it("uses the language subtag", () => {
    renderIn("pt-BR");
    expect(screen.getByTestId("close")).toHaveTextContent(STRINGS.pt.close);
  });

  it("formats numbers for the locale, leaves strings, keeps missing placeholders", () => {
    renderIn("de-DE");
    expect(screen.getByTestId("page")).toHaveTextContent("Seite 1.234 von x");
    expect(screen.getByTestId("missing")).toHaveTextContent("3 von {max} Zeichen");
  });

  it("overrides win", () => {
    renderIn("fr", { close: "Terminé" });
    expect(screen.getByTestId("close")).toHaveTextContent("Terminé");
  });
});

function Mixed() {
  const t = useStrings({ close: "x" });
  return <span data-testid="mixed">{t("copy")}</span>;
}

describe("useStrings types", () => {
  it("lets a component override one key and read another", () => {
    render(
      <I18nProvider locale="en">
        <Mixed />
      </I18nProvider>,
    );
    expect(screen.getByTestId("mixed")).toHaveTextContent("Copy");
  });
});

describe("formatNumber", () => {
  it("formats for a locale", () => {
    expect(formatNumber(1234.5, "en-US")).toBe("1,234.5");
    expect(formatNumber(0.5, "en-US", { style: "percent" })).toBe("50%");
  });
});
