import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { openStory, STORIES } from "./support.ts";

// Windows forced colours (High Contrast), emulated in Chromium: every story at 390px in English in the
// AnalyticsTrend theme. Each gets its screenshot in artifacts/forced-colours, for the owner to look at;
// the screenshots are never compared.
const SHOTS = join(import.meta.dirname, "..", "..", "artifacts", "forced-colours");
mkdirSync(SHOTS, { recursive: true });

test.use({ viewport: { width: 390, height: 740 }, hasTouch: true, isMobile: true, forcedColors: "active" });

/** The colour a CSS system colour resolves to, as the browser computes it. */
function systemColours(page: Page): Promise<Record<"Highlight" | "Canvas" | "CanvasText" | "ButtonText", string>> {
  return page.evaluate(() => {
    const resolve = (name: string) => {
      const probe = document.createElement("span");
      probe.style.color = name;
      document.body.append(probe);
      const colour = getComputedStyle(probe).color;
      probe.remove();
      return colour;
    };
    return {
      Highlight: resolve("Highlight"),
      Canvas: resolve("Canvas"),
      CanvasText: resolve("CanvasText"),
      ButtonText: resolve("ButtonText"),
    };
  });
}

test("the browser is emulating forced colours", async ({ page }) => {
  await openStory(page, STORIES[0]!.id);
  expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
});

for (const { id, title, name } of STORIES) {
  test(`${title} / ${name}`, async ({ page }) => {
    await openStory(page, id);

    // No element opts out of forced colours.
    const optOuts = await page.evaluate(() =>
      [...document.querySelectorAll("body, body *")]
        .filter((element) => (getComputedStyle(element) as CSSStyleDeclaration & { forcedColorAdjust: string }).forcedColorAdjust === "none")
        .map((element) => `${element.tagName.toLowerCase()}.${String(element.getAttribute("class") ?? "").split(" ")[0]}`),
    );
    expect.soft(optOuts, "no forced-color-adjust: none").toEqual([]);

    // The first stop shows where focus is: an outline in a system colour. A field's input draws none of its
    // own: the box round it (.dc-field-group, or any ancestor that has focus within) does, and its outline
    // must go when focus leaves, so a permanent outline cannot stand in for the ring.
    // An open dialog has focus already; it is cleared, so Tab finds the first stop.
    if (await page.locator("[role=dialog], [role=alertdialog], [role=menu], [role=listbox]").count()) await page.waitForTimeout(300);
    // An open dialog puts focus on its first stop itself, and traps it there: that stop is the one to look at.
    const inDialog = await page.evaluate(() => Boolean(document.activeElement?.closest("[role=dialog], [role=alertdialog]")));
    const stops = await page.evaluate(
      () =>
        [...document.querySelectorAll("button:not(:disabled), a[href], input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex='-1'])")]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return (
              box.width > 1 &&
              box.height > 1 &&
              element.checkVisibility({ visibilityProperty: true }) &&
              !element.closest("[aria-hidden=true], [inert]")
            );
          }).length,
    );
    if (!inDialog) {
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      await page.keyboard.press("Tab");
    }
    const focus = await page.evaluate(() => {
      const element = document.activeElement;
      if (!element || element === document.body) return { landed: false as const };
      // A dialog with nothing to press takes focus itself, as a landing place, not as a control: it has no ring.
      if (element.matches("[role=dialog], [role=alertdialog]")) return { landed: true as const, skipped: true as const };
      const ringOf = (each: Element) => {
        const style = getComputedStyle(each);
        return style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 1;
      };
      const target = `${element.tagName.toLowerCase()}.${String(element.getAttribute("class") ?? "").split(" ")[0]}`;
      if (ringOf(element)) return { landed: true as const, skipped: false as const, target, own: true as const, outlineWidth: parseFloat(getComputedStyle(element).outlineWidth) };
      let box: Element | null = null;
      for (let each = element.parentElement; each && !box; each = each.parentElement) {
        if (each.matches(".dc-field-group, :focus-within") && ringOf(each)) box = each;
      }
      box?.setAttribute("data-ring-candidate", "");
      return { landed: true as const, skipped: false as const, target, own: false as const, hasBox: box !== null };
    });
    expect.soft(focus.landed || stops === 0, `Tab reaches one of the ${stops} stops`).toBe(true);
    if (focus.landed && !focus.skipped) {
      if (focus.own) {
        expect.soft(focus.outlineWidth, `focus ring width of ${focus.target}`).toBeGreaterThanOrEqual(1);
      } else {
        expect.soft(focus.hasBox, `focus ring of ${focus.target}, on itself or the field box round it`).toBe(true);
      }
    }

    await page.screenshot({ path: join(SHOTS, `${id}.png`), fullPage: true });

    if (focus.landed && !focus.skipped && !focus.own && focus.hasBox) {
      await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
      // The box redraws a moment after focus leaves.
      const gone = await page
        .waitForFunction(() => {
          const box = document.querySelector("[data-ring-candidate]");
          return box !== null && getComputedStyle(box).outlineStyle === "none";
        }, undefined, { timeout: 1500 })
        .then(() => true, () => false);
      expect.soft(gone, `the ring round ${focus.target} goes when focus leaves`).toBe(true);
    }

  });
}

test.describe("states told apart without colour", () => {
  test("an invalid checkbox, chosen or not, has a dashed outline or border", async ({ page }) => {
    await openStory(page, "checks--checkbox-states");
    const boxes = page.locator(".dc-checkbox[data-invalid] .dc-checkbox-box");
    expect(await boxes.count()).toBeGreaterThanOrEqual(2);
    const states = await boxes.evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return {
          chosen: element.closest(".dc-checkbox")?.hasAttribute("data-selected") ?? false,
          dashed: style.borderStyle === "dashed" || style.outlineStyle === "dashed",
        };
      }),
    );
    expect(states.some((state) => state.chosen)).toBe(true);
    expect(states.some((state) => !state.chosen)).toBe(true);
    for (const state of states) expect(state.dashed).toBe(true);
  });

  test("the danger message has a double border", async ({ page }) => {
    await openStory(page, "form--summary-and-links");
    const style = await page
      .locator('.dc-form-message[data-tone="danger"]')
      .evaluate((element) => getComputedStyle(element).borderTopStyle);
    expect(style).toBe("double");
  });

  test("the chosen toggle is drawn with Highlight and an unchosen one is not", async ({ page }) => {
    await openStory(page, "button--toggle-buttons");
    const colours = await systemColours(page);
    const used = (selector: string) =>
      page.locator(selector).first().evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.backgroundColor, style.borderTopColor, style.outlineColor];
      });
    expect(await used(".dc-toggle-button[data-selected]")).toContain(colours.Highlight);
    expect(await used(".dc-toggle-button:not([data-selected]):not([data-disabled])")).not.toContain(colours.Highlight);
  });

  test("each chart series has its own dash pattern", async ({ page }) => {
    await openStory(page, "charts-multilinechart--five-lines-thirty-days");
    const dashes = await page.evaluate(() => {
      const bySeries = new Map<string, string>();
      for (const line of document.querySelectorAll(".dc-chart-series[data-series]")) {
        const series = line.getAttribute("data-series") ?? "";
        if (!bySeries.has(series)) bySeries.set(series, getComputedStyle(line).strokeDasharray);
      }
      return [...bySeries.values()];
    });
    expect(dashes.length).toBeGreaterThanOrEqual(5);
    expect(new Set(dashes).size).toBe(dashes.length);
  });

  test("the Sankey's Other box keeps its hatch", async ({ page }) => {
    await openStory(page, "charts-sankey--bars");
    const fills = await page.locator(".dc-flow-hatched").evaluateAll((elements) => elements.map((element) => getComputedStyle(element).fill));
    expect(fills.length).toBeGreaterThan(0);
    for (const fill of fills) expect(fill).toMatch(/^url\(/);
  });

  test("map shapes are Canvas with a CanvasText outline", async ({ page }) => {
    await openStory(page, "charts-choropleth--default");
    const colours = await systemColours(page);
    const shapes = await page.locator(".dc-map-shape").evaluateAll((elements) =>
      elements.map((element) => {
        const style = getComputedStyle(element);
        return { fill: style.fill, stroke: style.stroke };
      }),
    );
    expect(shapes.length).toBeGreaterThan(0);
    for (const shape of shapes) {
      expect(shape.fill).toBe(colours.Canvas);
      expect(shape.stroke).toBe(colours.CanvasText);
    }
  });
});
