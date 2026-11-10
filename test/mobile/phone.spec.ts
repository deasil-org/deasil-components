import { expect, test } from "@playwright/test";
import { openStory, sidewaysOverflow } from "./support.ts";
import { serverPage } from "./server-page.ts";

test.use({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true });

test.describe("AppShell", () => {
  // jsdom counts both layouts, so the unit suite turns these landmark rules off for AppShell;
  // here CSS hides one layout, and only the shown one is in the accessibility tree.
  for (const width of [390, 1280]) {
    for (const id of ["appshell--default", "appshell--with-header-and-banner"]) {
      test(`has one banner, and one navigation where it is shown, at ${width}px in ${id}`, async ({ browser }) => {
        const context = await browser.newContext({ viewport: { width, height: 800 }, hasTouch: width < 600, isMobile: width < 600 });
        const page = await context.newPage();
        await openStory(page, id);
        await expect(page.getByRole("banner")).toHaveCount(1);
        // On a phone the navigation is in the drawer, so it exists once the menu opens.
        if (width < 600) {
          await expect(page.getByRole("navigation")).toHaveCount(0);
          await page.getByRole("button", { name: "Menu" }).click();
        }
        await expect(page.getByRole("navigation")).toHaveCount(1);
        await context.close();
      });
    }
  }

  test("on first paint, before any script, the phone bar shows and the sidebar does not", async ({ browser }) => {
    const html = await serverPage("/test/mobile/ssr-shell.tsx");
    const context = await browser.newContext({
      viewport: { width: 390, height: 740 },
      hasTouch: true,
      isMobile: true,
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.setContent(html);
    const topbar = page.locator(".dc-shell-topbar");
    await expect(topbar).toBeVisible();
    await expect(page.locator(".dc-shell-sidebar")).toBeHidden();
    expect((await topbar.boundingBox())?.y).toBe(0);
    await context.close();
  });

  test("after scrolling, the header slot sits below the bar and leaves the menu button uncovered", async ({ page }) => {
    await openStory(page, "appshell--with-header-and-banner");
    await page.evaluate(() => {
      const main = document.querySelector<HTMLElement>(".dc-shell-main");
      if (main) main.style.minHeight = "2400px";
      window.scrollTo(0, 900);
    });
    await page.waitForFunction(() => window.scrollY > 800);
    const boxes = await page.evaluate(() => {
      const rect = (selector: string) => {
        const box = document.querySelector(selector)?.getBoundingClientRect();
        return box ? { top: box.top, bottom: box.bottom, left: box.left, right: box.right } : null;
      };
      const menu = document.querySelector(".dc-shell-menu")!.getBoundingClientRect();
      const hit = document.elementFromPoint(menu.left + menu.width / 2, menu.top + menu.height / 2);
      return {
        topbar: rect(".dc-shell-topbar"),
        header: rect(".dc-shell-header"),
        menuIsTopmost: Boolean(hit?.closest(".dc-shell-menu")),
      };
    });
    expect(boxes.topbar?.top).toBe(0);
    expect(boxes.header!.top).toBeGreaterThanOrEqual(boxes.topbar!.bottom - 0.5);
    expect(boxes.menuIsTopmost).toBe(true);
  });
});

test.describe("a sheet opened from inside a Drawer or Modal paints above it", () => {
  for (const [id, kind] of [
    ["scenarios-forms-in-overlays--in-drawer", "drawer"],
    ["scenarios-forms-in-overlays--in-dialog", "dialog"],
  ] as const) {
    test(`from a ${kind}`, async ({ page }) => {
      await openStory(page, id);
      await page.getByRole("button", { name: "Invite a teammate" }).click();
      const dialog = page.getByRole("dialog", { name: "Invite a teammate" });
      await expect(dialog).toBeVisible();
      await dialog.getByRole("button", { name: /Role/ }).click();
      const sheet = page.locator(".dc-sheet");
      await expect(sheet).toBeVisible();
      // Polled, because the sheet slides in.
      await expect
        .poll(() =>
          sheet.evaluate((element) => {
            const box = element.getBoundingClientRect();
            const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
            return Boolean(hit && element.contains(hit));
          }),
        )
        .toBe(true);
    });
  }
});

test.describe("Sankey", () => {
  for (const width of [320, 390]) {
    test(`scrolls inside its region at ${width}px, not the page`, async ({ page }) => {
      await page.setViewportSize({ width, height: 740 });
      await openStory(page, "charts-sankey--bars");
      expect(await sidewaysOverflow(page)).toBe(0);
      const region = await page.locator(".dc-flow-scroll").evaluate((element) => ({
        scrollWidth: element.scrollWidth,
        clientWidth: element.clientWidth,
        overflowX: getComputedStyle(element).overflowX,
        svgWidth: element.querySelector("svg")!.getBoundingClientRect().width,
      }));
      expect(region.scrollWidth).toBeGreaterThan(region.clientWidth);
      expect(["auto", "scroll"]).toContain(region.overflowX);
      // Under touch emulation the drawing is kept at 1:1.
      expect(region.svgWidth).toBeGreaterThanOrEqual(976);
    });
  }
});

test.describe("German at 320px", () => {
  test.use({ viewport: { width: 320, height: 740 } });

  test("a CodePanel's tabs and a refused copy fit", async ({ page }) => {
    await openStory(page, "codepanel--copy-failed", { locale: "de" });
    await expect(page.getByRole("button", { name: "Kopieren fehlgeschlagen" })).toBeVisible();
    expect(await sidewaysOverflow(page)).toBe(0);
    const tabs = page.getByRole("tablist");
    await expect(tabs).toBeVisible();
    expect(await tabs.evaluate((element) => element.getBoundingClientRect().right <= document.documentElement.clientWidth)).toBe(true);
  });

  for (const id of ["table-and-pagination--pagination-phone-width", "tabs--phone-width-with-many-tabs", "charts-multilinechart--phone-width"]) {
    test(`${id} does not push the page sideways`, async ({ page }) => {
      await openStory(page, id, { locale: "de" });
      expect(await sidewaysOverflow(page)).toBe(0);
    });
  }
});

test.describe("table cards with an actions column at 390px", () => {
  test("no sideways scroll, and every action can be reached", async ({ page }) => {
    await openStory(page, "charts-reporttable--phone-cards-with-actions");
    expect(await sidewaysOverflow(page)).toBe(0);
    const actions = page.getByRole("button", { name: /^Open / });
    const count = await actions.count();
    expect(count).toBeGreaterThan(0);
    for (let index = 0; index < count; index++) {
      const each = actions.nth(index);
      await each.scrollIntoViewIfNeeded();
      const hit = await each.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const found = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
        return {
          inside: box.left >= 0 && box.right <= document.documentElement.clientWidth,
          reachable: Boolean(found && element.contains(found)),
        };
      });
      expect(hit, `action ${index}`).toEqual({ inside: true, reachable: true });
    }
  });
});
