import { cleanup } from "@testing-library/react";
import { afterEach, beforeAll, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

// Testing Library only auto-cleans when vitest runs with globals enabled,
// which this package does not. Without this, every render stays in the
// document and the second test in a file finds two of everything.
afterEach(cleanup);

// axe probes canvas support for one image rule; jsdom has no canvas and says
// so on every run. Answering "no canvas" keeps the output quiet.
beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});
