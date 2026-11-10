import { composeStories } from "@storybook/react";
import { cleanup, render } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import * as preview from "../.storybook/preview.tsx";
import { THEME_NAMES } from "../.storybook/themes.ts";
import { expectNoAxeViolations } from "./axe.ts";

// Every story is a test: it must render and pass axe. New stories are
// covered by the glob. This runs in the same jsdom project as the rest of the
// suite rather than through Storybook's Vitest addon, which needs a real browser.
const modules = import.meta.glob<Record<string, unknown>>("../src/**/*.stories.tsx", { eager: true });

// axe probes canvas support for one image rule; jsdom has no canvas and says so
// on every run. Answering "no canvas" keeps the output quiet.
beforeAll(() => {
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

it("finds the stories", () => {
  expect(Object.keys(modules).length).toBeGreaterThanOrEqual(1);
});

// Each story is checked once, in the default theme. The theme cannot change
// what axe finds here: axe cannot measure colour contrast in jsdom (it reports
// it as incomplete), and everything else it checks is structure, which is the
// same in every theme. Contrast is held by the token tests, which cover every
// theme and both modes. The side-by-side check runs once as well: it draws the
// story twice in one document, so its ids must be unique.
//
// Rendering a composed story as a component (`<Story />`) does not run its
// `play` function, so those checks see only the first state. A story that has a
// `play` function is therefore also run with `Story.run()`, and axe checks the
// state it leaves behind.
const annotations = {
  ...preview,
  initialGlobals: { ...preview.initialGlobals, theme: THEME_NAMES[0] },
};

// AppShell draws both its layouts and lets CSS show one (a banner in the top
// bar on a phone, one in the logo area on a wide screen). jsdom applies no
// CSS, so both banners count here; the browser shows one. The browser build is
// where that is checked, so these two rules are left out for its stories.
const BOTH_LAYOUTS = ["landmark-no-duplicate-banner", "landmark-unique"];
const exceptFor = (path: string) => (path.endsWith("/views/app-shell.stories.tsx") ? BOTH_LAYOUTS : []);

describe.each(Object.entries(modules))("%s", (path, module) => {
  const stories = Object.entries(composeStories(module as Parameters<typeof composeStories>[0], annotations)) as [
    string,
    React.ComponentType,
  ][];
  it.each(stories)("%s renders and passes axe", async (_name, Story) => {
    const { container } = render(<Story />);
    await expectNoAxeViolations(container, exceptFor(path));
  });
  const withPlay = stories.filter(([, Story]) => Boolean((Story as { play?: unknown }).play));
  it.skipIf(withPlay.length === 0).each(withPlay)("%s passes axe after its play function", async (_name, Story) => {
    await (Story as unknown as { run: () => Promise<void> }).run();
    await expectNoAxeViolations(document.body, exceptFor(path));
    cleanup();
  });
  it.each(stories)("%s has unique ids in side-by-side mode", (_name, Story) => {
    const { container } = render(
      <preview.SideBySide>
        <Story />
      </preview.SideBySide>,
    );
    // axe 4.13 no longer ships duplicate-id-aria (WCAG 4.1.1 is obsolete in
    // 2.2), so check the ids directly: two panes must not share one.
    const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });
});
