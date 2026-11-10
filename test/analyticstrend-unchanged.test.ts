import { describe, expect, it } from "vitest";
import type { ThemeMode } from "../src/tokens";
import { theme } from "../themes/analyticstrend";

// AnalyticsTrend's own palette, pinned under the names this library gives
// each token. The theme may add tokens AnalyticsTrend never had; it may not
// change one of these.
const LIGHT: Partial<Record<keyof ThemeMode, string>> = {
  surface: "#ffffff",
  "surface-raised": "#f8f6ff",
  "surface-sidebar": "#f8f6ff",
  border: "#e7e2fb",
  "border-strong": "#918bac",
  text: "#1d1640",
  "text-muted": "#6b6590",
  accent: "#6a4cff",
  "accent-hover": "#5a3ee6",
  "on-accent": "#ffffff",
  "accent-soft": "#efebff",
  "on-accent-soft": "#694afd",
  focus: "#6a4cff",
  success: "#008151",
  danger: "#d92d20",
  warning: "#b54708",
  brand: "#6a4cff",
  "on-brand": "#ffffff",
  "code-surface": "#17152b",
  "code-text": "#e9e6ff",
  "code-keyword": "#c9bcff",
  "code-string": "#86d9a8",
  "code-comment": "#8e89ad",
  "code-function": "#f0c987",
  "code-control-surface": "#221f3d",
  "code-control-border": "#64618b",
  "chart-1": "#077a9c",
  "chart-2": "#b06504",
  "chart-3": "#9a204e",
  "chart-4": "#9680d2",
  "chart-5": "#376617",
  // AnalyticsTrend's chart-other follows border-strong, and map-outline follows text.
  "chart-other": "#918bac",
  "map-1": "#ddd5ff",
  "map-2": "#b4a2ff",
  "map-3": "#8a6eff",
  "map-4": "#5f3df0",
  "map-5": "#3a1fa8",
  "map-none": "#ecebf1",
  "map-outline": "#1d1640",
  backdrop: "rgb(17 18 20 / 0.45)",
  "shadow-raised": "0 10px 28px rgb(29 22 64 / 0.16)",
};

const DARK: Partial<Record<keyof ThemeMode, string>> = {
  surface: "#111214",
  "surface-raised": "#1b1c20",
  "surface-sidebar": "#16171a",
  border: "#2a2c31",
  "border-strong": "#646771",
  text: "#eceef2",
  "text-muted": "#9a9ea8",
  accent: "#9d86ff",
  "accent-hover": "#b3a1ff",
  "on-accent": "#111214",
  "accent-soft": "#262245",
  "on-accent-soft": "#c9bcff",
  focus: "#9d86ff",
  success: "#4fd49a",
  danger: "#f87171",
  warning: "#fdb022",
  brand: "#9d86ff",
  "on-brand": "#111214",
  "code-surface": "#17152b",
  "code-text": "#e9e6ff",
  "code-keyword": "#c9bcff",
  "code-string": "#86d9a8",
  "code-comment": "#8e89ad",
  "code-function": "#f0c987",
  "code-control-surface": "#221f3d",
  "code-control-border": "#64618b",
  "chart-1": "#0594bc",
  "chart-2": "#c07009",
  "chart-3": "#c34970",
  "chart-4": "#725ca9",
  "chart-5": "#659649",
  "chart-other": "#646771",
  "map-1": "#2f2963",
  "map-2": "#463a96",
  "map-3": "#6a52cf",
  "map-4": "#9a82ff",
  "map-5": "#cdbfff",
  "map-none": "#25262b",
  "map-outline": "#eceef2",
  backdrop: "rgb(0 0 0 / 0.6)",
  "shadow-raised": "0 10px 28px rgb(0 0 0 / 0.5)",
};

describe("AnalyticsTrend theme", () => {
  it("keeps every AnalyticsTrend colour", () => {
    expect(theme.light).toMatchObject(LIGHT);
    expect(theme.dark).toMatchObject(DARK);
  });
});
