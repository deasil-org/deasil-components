import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";

// Testing Library only auto-cleans when vitest runs with globals enabled,
// which this package does not. Without this, every render stays in the
// document and the second test in a file finds two of everything.
afterEach(cleanup);

// axe probes canvas support for one image rule; jsdom has no canvas and says
// so on every run. Answering "no canvas" keeps the output quiet. Set before each
// test, because a file that restores all mocks removes a spy made once.
// A file that runs in the node environment, as a server does, has no canvas.
beforeEach(() => {
  if (typeof HTMLCanvasElement === "undefined") return;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

// jsdom has no Web Animations. React Aria's shared-element transition asks an
// element for its running animations; none are ever running here.
if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}
