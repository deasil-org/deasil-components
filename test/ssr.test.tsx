import { act } from "@testing-library/react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import * as main from "../src/index.ts";
import * as icons from "../src/icons/index.ts";
import * as charts from "../src/charts/index.ts";
import * as views from "../src/views/index.ts";
import { FIXTURES } from "./ssr-fixtures.tsx";

// Hooks, helpers and constants are exported beside components; a component is
// a capitalised function, and anything else capitalised that is not one is
// listed here.
const NOT_COMPONENTS = new Set<string>(["STRINGS"]);

function componentNames(module: Record<string, unknown>): string[] {
  return Object.entries(module)
    .filter(
      ([name, value]) =>
        /^[A-Z]/.test(name) &&
        !NOT_COMPONENTS.has(name) &&
        (typeof value === "function" || (typeof value === "object" && value !== null)),
    )
    .map(([name]) => name);
}

describe("fixtures", () => {
  it("covers every component exported from an entry point", () => {
    const exported = [main, icons, charts, views].flatMap((module) => componentNames(module));
    const missing = exported.filter((name) => !(name in FIXTURES));
    expect(missing, `add a FIXTURES entry for: ${missing.join(", ")}`).toEqual([]);
  });

  it("names nothing that does not exist", () => {
    const exported = new Set(
      [main, icons, charts, views].flatMap((module) => componentNames(module)),
    );
    const internal = new Set([
      "FieldLabel",
      "FieldDescription",
      "FieldErrorText",
      "FieldGroup",
      "CharacterCount",
      "ResponsiveOverlay",
    ]);
    const stale = Object.keys(FIXTURES).filter((name) => !exported.has(name) && !internal.has(name));
    expect(stale).toEqual([]);
  });
});

describe("server rendering", () => {
  it.each(Object.entries(FIXTURES))(
    "%s renders on the server and hydrates without mismatch",
    async (_name, fixture: () => ReactElement) => {
      const html = renderToString(fixture());
      const container = document.createElement("div");
      container.innerHTML = html;
      document.body.append(container);
      const onRecoverableError = vi.fn();
      let root!: ReturnType<typeof hydrateRoot>;
      await act(async () => {
        root = hydrateRoot(container, fixture(), { onRecoverableError });
      });
      act(() => root.unmount());
      container.remove();
      expect(onRecoverableError).not.toHaveBeenCalled();
    },
  );
});
