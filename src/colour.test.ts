import { describe, expect, it } from "vitest";
import {
  compositeOver,
  contrastRatio,
  oklabDistance,
  oklchChroma,
  oklchLightness,
  simulate,
  toOklab,
} from "./colour.ts";

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 2);
  });

  it("matches the reference value for #6a4cff on white", () => {
    expect(contrastRatio("#6a4cff", "#ffffff")).toBeCloseTo(5.13, 2);
  });

  it("does not depend on argument order", () => {
    expect(contrastRatio("#ffffff", "#6a4cff")).toBe(contrastRatio("#6a4cff", "#ffffff"));
  });
});

describe("oklabDistance", () => {
  it("is 0 for the same colour", () => {
    expect(oklabDistance("#6a4cff", "#6a4cff")).toBe(0);
  });

  it("is about 100 between black and white", () => {
    expect(oklabDistance("#000000", "#ffffff")).toBeCloseTo(100, 0);
  });
});

describe("simulate", () => {
  it("matches the reference protan simulation of red", () => {
    expect(simulate("#ff0000", "protan")).toBe("#6d5f00");
  });

  it("leaves greys unchanged", () => {
    expect(simulate("#808080", "deutan")).toBe("#808080");
  });
});

describe("oklch helpers", () => {
  it("reads lightness and chroma", () => {
    expect(oklchLightness("#ffffff")).toBeCloseTo(1, 3);
    expect(oklchChroma("#808080")).toBeCloseTo(0, 3);
    expect(oklchChroma("#ff0000")).toBeCloseTo(0.2577, 3);
    expect(toOklab("#000000")).toEqual([0, 0, 0]);
  });
});

describe("compositeOver", () => {
  it("flattens a translucent colour onto its background", () => {
    expect(compositeOver("rgb(0 0 0 / 0.5)", "#ffffff")).toBe("#808080");
  });

  it("returns the colour itself when opaque", () => {
    expect(compositeOver("rgb(10 20 30)", "#ffffff")).toBe("#0a141e");
  });

  it("rejects anything else", () => {
    expect(() => compositeOver("#000000", "#ffffff")).toThrow();
  });
});
