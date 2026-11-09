// Colour maths for the theme tests: WCAG 2.2 contrast, OKLab distances and
// the Machado, Oliveira & Fernandes (2009) colour-blindness simulation.
// Colours are `#rrggbb`, apart from `compositeOver`, which also reads the
// `rgb(r g b / a)` form that `backdrop` uses.

type Rgb = [number, number, number];

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** WCAG 2.2's contrast ratio between two `#rrggbb` colours. */
export function contrastRatio(a: string, b: string): number {
  const [lighter, darker] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (lighter! + 0.05) / (darker! + 0.05);
}

const MACHADO: Record<"protan" | "deutan", [Rgb, Rgb, Rgb]> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
};

function linear(hex: string): Rgb {
  const part = (offset: number) => {
    const value = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return [part(1), part(3), part(5)];
}

function toHex(rgb: Rgb): string {
  const encode = (value: number) => {
    const c = value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, c)) * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${rgb.map(encode).join("")}`;
}

function oklab([r, g, b]: Rgb): Rgb {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** A `#rrggbb` colour as OKLab `[L, a, b]`. */
export function toOklab(hex: string): Rgb {
  return oklab(linear(hex));
}

/** Euclidean distance between two colours in OKLab, times 100. */
export function oklabDistance(a: string, b: string): number {
  const [x, y] = [toOklab(a), toOklab(b)];
  return 100 * Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

/** How a protan or deutan reader sees a colour (Machado 2009, severity 1). */
export function simulate(hex: string, kind: "protan" | "deutan"): string {
  const clamp = (value: number) => Math.max(0, Math.min(1, value));
  const [r, g, b] = linear(hex);
  return toHex(MACHADO[kind].map((row) => clamp(row[0] * r + row[1] * g + row[2] * b)) as Rgb);
}

/** OKLCH lightness, 0 to 1. */
export function oklchLightness(hex: string): number {
  return toOklab(hex)[0];
}

/** OKLCH chroma. */
export function oklchChroma(hex: string): number {
  const [, a, b] = toOklab(hex);
  return Math.hypot(a, b);
}

/** Flattens an `rgb(r g b / a)` colour onto a `#rrggbb` background. */
export function compositeOver(rgba: string, background: string): string {
  const match = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+)(%?))?\s*\)$/.exec(
    rgba.trim(),
  );
  if (!match) throw new Error(`Not an rgb() colour: ${rgba}`);
  const alpha = match[4] === undefined ? 1 : Number(match[4]) / (match[5] ? 100 : 1);
  const top = [match[1], match[2], match[3]].map(Number);
  const below = [1, 3, 5].map((offset) => Number.parseInt(background.slice(offset, offset + 2), 16));
  const mixed = top.map((value, i) => Math.round(value * alpha + below[i]! * (1 - alpha)));
  return `#${mixed.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}
