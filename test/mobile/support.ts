import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

type IndexEntry = { id: string; title: string; name: string; type: string };

const ENTRIES = (
  JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "storybook-static", "index.json"), "utf8")) as {
    entries: Record<string, IndexEntry>;
  }
).entries;

/** Every story in the Storybook build, from its index. */
export const STORIES = Object.values(ENTRIES).filter((entry) => entry.type === "story");

export function story(id: string): IndexEntry {
  const found = ENTRIES[id];
  if (!found) throw new Error(`No story with the id ${id}`);
  return found;
}

export type Globals = { locale?: string; theme?: string; mode?: string };

export function storyUrl(id: string, globals: Globals = {}): string {
  const pairs = Object.entries({ theme: "analyticstrend", locale: "en", ...globals }).map(([k, v]) => `${k}:${v}`);
  return `/iframe.html?id=${id}&viewMode=story&globals=${pairs.join(";")}`;
}

/** Opens a story and waits until it has rendered, its fonts have loaded and a few frames have passed. */
export async function openStory(page: Page, id: string, globals: Globals = {}, options: { javaScript?: boolean } = {}) {
  await page.goto(storyUrl(id, globals));
  if (options.javaScript === false) return;
  await page.waitForFunction(() => {
    const classes = document.body.classList;
    // Shown and drawn: Storybook reveals the page a moment before React has put the story in it.
    const drawn = (document.getElementById("storybook-root")?.childElementCount ?? 0) > 0;
    return (classes.contains("sb-show-main") && drawn) || classes.contains("sb-show-errordisplay");
  });
  const failed = await page.evaluate(() => document.body.classList.contains("sb-show-errordisplay"));
  if (failed) throw new Error(`Story ${id} failed to render`);
  await page.evaluate(
    () =>
      document.fonts.ready.then(
        () => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
      ),
  );
}

/** Pixels the page is wider than the window, or 0 when it fits. */
export function sidewaysOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(0, root.scrollWidth - Math.min(root.clientWidth, window.innerWidth));
  });
}

export type Target = { target: string; width: number; height: number };

/** Interactive elements below 44x44, unless a label or a `data-touch-target` ancestor reaches it. */
export function smallTargets(page: Page, options: { calendarCells?: boolean } = {}): Promise<Target[]> {
  return page.evaluate((exemptCalendarCells) => {
    const SELECTOR = [
      "button",
      "a[href]",
      "input",
      "select",
      "textarea",
      "[role=button]",
      "[role=checkbox]",
      "[role=radio]",
      "[role=switch]",
      "[role=tab]",
      "[role=menuitem]",
      "[role=option]",
      "[role=slider]",
    ].join(",");
    const MIN = 44;
    const visible = (element: Element) => {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) return false;
      if (element.closest("[aria-hidden=true], [inert], [hidden]")) return false;
      const style = getComputedStyle(element);
      if (style.visibility === "hidden" || style.display === "none") return false;
      // Inside a visually hidden wrapper, such as the screen-reader dismiss buttons around a popover.
      for (let each = element.parentElement; each; each = each.parentElement) {
        const outer = each.getBoundingClientRect();
        if (outer.width <= 1 && outer.height <= 1 && getComputedStyle(each).overflow === "hidden") return false;
      }
      return true;
    };
    const big = (element: Element) => {
      const box = element.getBoundingClientRect();
      return box.width >= MIN - 0.5 && box.height >= MIN - 0.5;
    };
    const describe = (element: Element) => {
      const name = element.getAttribute("aria-label") ?? element.textContent?.trim().slice(0, 30) ?? "";
      const role = element.getAttribute("role");
      const first = typeof element.className === "string" ? element.className.split(" ")[0] : "";
      return `${element.tagName.toLowerCase()}${role ? `[role=${role}]` : ""}${first ? `.${first}` : ""} "${name}"`;
    };
    return [...document.querySelectorAll(SELECTOR)]
      .filter((element) => {
        if (!visible(element)) return false;
        if (element.closest("[data-touch-target-exempt]")) return false;
        // WCAG 2.5.8 exempts a link inside a line of running text.
        if (element.matches("a[href]") && getComputedStyle(element).display === "inline") return false;
        if (big(element)) return false;
        const closest = element.closest("label, [data-touch-target]");
        if (closest && visible(closest) && big(closest)) return false;
        // Ruling: calendar day cells at 320px are about 41px wide; the date fields are the equivalent control.
        if (exemptCalendarCells && element.closest("[role=grid]") && element.getBoundingClientRect().width >= 40) {
          return false;
        }
        return true;
      })
      .map((element) => {
        const box = element.getBoundingClientRect();
        return {
          target: describe(element),
          width: Math.round(box.width * 10) / 10,
          height: Math.round(box.height * 10) / 10,
        };
      });
  }, options.calendarCells ?? false);
}

/** Text inputs under 16px, which make a phone browser zoom in on focus. */
export function zoomingInputs(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll("input, textarea")]
      .filter((element) => {
        if (
          element instanceof HTMLInputElement &&
          ["checkbox", "radio", "hidden", "range", "file", "color"].includes(element.type)
        ) {
          return false;
        }
        const box = element.getBoundingClientRect();
        // A 1px, aria-hidden proxy input (the combo box's form value) is never seen or focused.
        if (box.width <= 1 || element.closest("[aria-hidden=true]")) return false;
        return box.height > 0 && parseFloat(getComputedStyle(element).fontSize) < 16;
      })
      .map(
        (element) =>
          `${element.tagName.toLowerCase()} ${element.getAttribute("name") ?? element.getAttribute("aria-label") ?? ""} ${getComputedStyle(element).fontSize}`,
      ),
  );
}
