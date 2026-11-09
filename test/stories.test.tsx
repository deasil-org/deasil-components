import { composeStories } from "@storybook/react";
import { render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as preview from "../.storybook/preview.tsx";
import { THEME_NAMES } from "../.storybook/themes.ts";
import { expectNoAxeViolations } from "./axe.ts";

// Every story is a test: it must render, and it must pass axe, in every
// theme. New stories are covered by the glob. This runs in the same jsdom
// project as the rest of the suite rather than through Storybook's Vitest
// addon, which needs a real browser.
const modules = import.meta.glob<Record<string, unknown>>("../src/**/*.stories.tsx", { eager: true });

// axe probes canvas support for one image rule; jsdom has no canvas and says so
// on every run. Answering "no canvas" keeps the output quiet.
beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

it("finds the stories", () => {
  expect(Object.keys(modules).length).toBeGreaterThanOrEqual(1);
});

describe.each(THEME_NAMES)("%s theme", (theme) => {
  const annotations = {
    ...preview,
    initialGlobals: { ...preview.initialGlobals, theme },
  };
  describe.each(Object.entries(modules))("%s", (_path, module) => {
    const stories = Object.entries(
      composeStories(module as Parameters<typeof composeStories>[0], annotations),
    ) as [string, React.ComponentType][];
    it.each(stories)("%s renders and passes axe", async (_name, Story) => {
      const { container } = render(<Story />);
      await expectNoAxeViolations(container);
    });
  });
});
