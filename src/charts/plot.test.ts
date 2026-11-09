import { describe, expect, it } from "vitest";
import { compactNumber, longestLabel, niceTicks, seriesColour, xPercent, yPercent } from "./plot.ts";

describe("niceTicks", () => {
  it("covers the maximum with two round steps above zero", () => {
    expect(niceTicks(1930)).toEqual([0, 1000, 2000]);
    expect(niceTicks(12)).toEqual([0, 6, 12]);
    expect(niceTicks(250)).toEqual([0, 150, 300]);
  });

  it("uses whole numbers for small counts", () => {
    expect(niceTicks(3)).toEqual([0, 2, 4]);
    expect(niceTicks(1)).toEqual([0, 1, 2]);
  });

  it("still draws a scale when every value is zero", () => {
    expect(niceTicks(0)).toEqual([0, 1, 2]);
  });
});

describe("compactNumber", () => {
  it("shortens thousands and millions", () => {
    expect(compactNumber(0)).toBe("0");
    expect(compactNumber(950)).toBe("950");
    expect(compactNumber(1000)).toBe("1k");
    expect(compactNumber(1200)).toBe("1.2k");
    expect(compactNumber(15000)).toBe("15k");
    expect(compactNumber(2_500_000)).toBe("2.5M");
  });

  it("follows the locale when given one", () => {
    for (const locale of ["de-DE", "fr-FR", "en"]) {
      expect(compactNumber(1234, locale)).toBe(new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(1234));
    }
    expect(compactNumber(1234, "de-DE")).not.toBe(compactNumber(1234));
  });
});

describe("positions", () => {
  it("spreads points across the width with a small inset", () => {
    expect(xPercent(0, 3)).toBe(1);
    expect(xPercent(1, 3)).toBe(50);
    expect(xPercent(2, 3)).toBe(99);
    expect(xPercent(0, 1)).toBe(50);
  });

  it("places a value against the chart's top", () => {
    expect(yPercent(0, 2000)).toBe(100);
    expect(yPercent(2000, 2000)).toBe(0);
    expect(yPercent(500, 2000)).toBe(75);
  });
});

describe("longestLabel", () => {
  it("is the longest of the labels, the first when they tie", () => {
    expect(longestLabel(["0", "1.2k", "15k", "2.5M"])).toBe("1.2k");
    expect(longestLabel([])).toBe("");
  });
});

describe("seriesColour", () => {
  it("names the five chart tokens, then the other token", () => {
    expect(seriesColour(0)).toBe("var(--dc-color-chart-1)");
    expect(seriesColour(4)).toBe("var(--dc-color-chart-5)");
    expect(seriesColour(5)).toBe("var(--dc-color-chart-other)");
    expect(seriesColour(40)).toBe("var(--dc-color-chart-other)");
  });
});
