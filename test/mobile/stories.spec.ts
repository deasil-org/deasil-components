import { expect, test } from "@playwright/test";
import { openStory, sidewaysOverflow, smallTargets, STORIES, zoomingInputs } from "./support.ts";

const WIDTHS = [320, 390] as const;

test("a touch phone reports a coarse pointer, so the 44px rule is what is measured", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 740 } });
  const phone = await context.newPage();
  await openStory(phone, STORIES[0]!.id);
  expect(await phone.evaluate(() => matchMedia("(pointer: coarse)").matches)).toBe(true);
  expect(await phone.evaluate(() => matchMedia("(hover: none)").matches)).toBe(true);
  await context.close();
});

// Every story, at both widths, in English and German in the AnalyticsTrend theme. One page load
// runs all three checks, so the suite stays quick.
for (const width of WIDTHS) {
  for (const locale of ["en", "de"]) {
    test.describe(`${width}px, ${locale}`, () => {
      test.use({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });
      for (const { id, title, name } of STORIES) {
        test(`${title} / ${name}`, async ({ page }) => {
          await openStory(page, id, { locale });
          expect.soft(await sidewaysOverflow(page), "no sideways page scroll").toBe(0);
          expect.soft(await smallTargets(page, { calendarCells: width <= 320 }), "touch targets are at least 44px").toEqual([]);
          expect.soft(await zoomingInputs(page), "inputs don't trigger zoom").toEqual([]);
        });
      }
    });
  }
}

// The other two themes only check the width.
for (const theme of ["joy", "tailwind"]) {
  for (const width of WIDTHS) {
    test.describe(`${theme} theme, ${width}px`, () => {
      test.use({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });
      for (const { id, title, name } of STORIES) {
        test(`${title} / ${name}`, async ({ page }) => {
          await openStory(page, id, { theme });
          expect(await sidewaysOverflow(page), "no sideways page scroll").toBe(0);
        });
      }
    });
  }
}
