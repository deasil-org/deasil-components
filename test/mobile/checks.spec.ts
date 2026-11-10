import { expect, test, type Page } from "@playwright/test";
import { openStory, smallTargets, zoomingInputs } from "./support.ts";

// The measurements in support.ts judge every story, so these pages show each one catching a bad case and
// letting a good one through. A check that never fails would pass every story.
test.use({ viewport: { width: 320, height: 740 }, hasTouch: true, isMobile: true });

async function show(page: Page, body: string) {
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width"><style>
    button, a { font: 14px sans-serif } .box { display: block; width: 41px; height: 10px; padding: 0; border: 0 }
    </style></head><body>${body}</body></html>`);
}

const names = async (page: Page, options = { calendarCells: true }) =>
  (await smallTargets(page, options)).map((target) => target.target);

test.describe("touch targets", () => {
  test("a big button passes and a small one is reported", async ({ page }) => {
    await show(page, `<button style="width:50px;height:50px">Big</button><button style="width:30px;height:30px">Small</button>`);
    expect(await names(page)).toEqual([expect.stringContaining("Small")]);
  });

  test("a calendar day cell of about 41px passes, in the calendar only", async ({ page }) => {
    await show(page, `<div role="grid"><div role="row"><div role="gridcell">
      <div class="dc-calendar-cell" role="button" style="width:41px;height:44px">1</div></div></div></div>`);
    expect(await names(page)).toEqual([]);
  });

  test("a short or narrow calendar cell is reported", async ({ page }) => {
    await show(page, `<div role="grid"><div class="dc-calendar-cell" role="button" style="width:41px;height:30px">1</div>
      <div class="dc-calendar-cell" role="button" style="width:30px;height:44px">2</div></div>`);
    expect(await names(page)).toHaveLength(2);
  });

  test("a small control in another grid, such as a table, is reported", async ({ page }) => {
    await show(page, `<table role="grid"><tr><td><button class="box">x</button></td></tr></table>`);
    expect(await names(page)).toHaveLength(1);
  });

  test("a link inside a sentence passes", async ({ page }) => {
    await show(page, `<p>Read the <a href="#a">privacy notice</a> before you sign in.</p>`);
    expect(await names(page)).toEqual([]);
  });

  test("a link in a bold phrase inside a sentence passes", async ({ page }) => {
    await show(page, `<p>Read <strong>the <a href="#a">notice</a></strong> before you sign in.</p>`);
    expect(await names(page)).toEqual([]);
  });

  test("an inline link on its own, with no text round it, is reported", async ({ page }) => {
    await show(page, `<div><a href="#a">Pricing</a></div><nav><a href="#b">Docs</a> <a href="#c">Blog</a></nav>`);
    expect(await names(page)).toHaveLength(3);
  });

  test("a control collapsed to nothing is reported, not skipped as hidden", async ({ page }) => {
    await show(page, `<button style="width:0;height:0;padding:0;border:0;overflow:hidden">Gone</button>`);
    expect(await names(page)).toEqual([expect.stringContaining("Gone")]);
  });

  test("controls that are really hidden are not reported", async ({ page }) => {
    await show(page, `<button style="display:none">a</button><button style="visibility:hidden;width:10px;height:10px">b</button>
      <div aria-hidden="true"><button class="box">c</button></div><input type="hidden" name="h">
      <div style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)"><button class="box">d</button></div>`);
    expect(await names(page)).toEqual([]);
  });
});

test.describe("inputs", () => {
  test("a 14px input is reported and a 16px one passes", async ({ page }) => {
    await show(page, `<input style="font-size:14px" name="small"><input style="font-size:16px" name="fine">`);
    expect(await zoomingInputs(page)).toEqual([expect.stringContaining("small")]);
  });
});

test.describe("opening a story", () => {
  test("refuses a theme that did not take effect", async ({ page }) => {
    await expect(openStory(page, "badge--phone-width", { theme: "nonesuch" })).rejects.toThrow(/asked for theme nonesuch/);
  });

  test("applies the language and the theme it was asked for", async ({ page }) => {
    await openStory(page, "badge--phone-width", { theme: "joy", locale: "de" });
    expect(await page.evaluate(() => [document.documentElement.lang, document.getElementById("dc-theme")?.dataset.name])).toEqual([
      "de",
      "joy",
    ]);
  });

  test("returns only after the story's play function has run", async ({ page }) => {
    await openStory(page, "codepanel--copy-failed");
    // Read at once, with no waiting: the copy is refused in `play`.
    expect(await page.locator(".dc-copy-button").evaluate((button) => button.getAttribute("data-state"))).toBe("failed");
  });
});
