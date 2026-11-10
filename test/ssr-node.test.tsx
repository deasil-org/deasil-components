// @vitest-environment node
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FIXTURES } from "./ssr-fixtures.tsx";

// The jsdom test (ssr.test.tsx) renders on the server inside a page that has
// a `window`, so a read of `window`, `document` or `matchMedia` during render
// would pass there. Here there is none, as on a real server.
describe("server rendering with no browser globals", () => {
  it("has none", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });

  it.each(Object.entries(FIXTURES))("%s renders to a string", (_name, fixture) => {
    expect(typeof renderToString(fixture())).toBe("string");
  });
});
