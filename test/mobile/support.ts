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

/**
 * Opens a story and waits until Storybook has finished rendering it, `play` included, its fonts have
 * loaded and a few frames have passed. Throws if it errored, or if the theme or language asked for is
 * not the one the preview applied, so a dropped global cannot leave a pass measuring the wrong thing.
 */
export async function openStory(page: Page, id: string, globals: Globals = {}, options: { javaScript?: boolean } = {}) {
  await page.goto(storyUrl(id, globals));
  if (options.javaScript === false) return;
  const wanted = { theme: "analyticstrend", locale: "en", ...globals };
  await page.waitForFunction(() => {
    if (document.body.classList.contains("sb-show-errordisplay")) return true;
    // Storybook's own phase: "finished" comes after the play function.
    const phase = (window as unknown as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } })
      .__STORYBOOK_PREVIEW__?.currentRender?.phase;
    return phase === "finished" || phase === "errored" || phase === "aborted";
  });
  const state = await page.evaluate(() => ({
    failed:
      document.body.classList.contains("sb-show-errordisplay") ||
      ["errored", "aborted"].includes(
        String(
          (window as unknown as { __STORYBOOK_PREVIEW__?: { currentRender?: { phase?: string } } })
            .__STORYBOOK_PREVIEW__?.currentRender?.phase,
        ),
      ),
    drawn: (document.getElementById("storybook-root")?.childElementCount ?? 0) > 0,
    theme: document.getElementById("dc-theme")?.dataset.name,
    locale: document.documentElement.lang,
  }));
  if (state.failed) throw new Error(`Story ${id} failed to render`);
  if (!state.drawn) throw new Error(`Story ${id} drew nothing`);
  if (state.theme !== wanted.theme) throw new Error(`Story ${id}: asked for theme ${wanted.theme}, got ${state.theme}`);
  if (state.locale !== wanted.locale) throw new Error(`Story ${id}: asked for language ${wanted.locale}, got ${state.locale}`);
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
      "input:not([type=hidden])",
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
    // Hidden means display: none, visibility: hidden or aria-hidden (or inert, or the hidden attribute), or
    // a wrapper that is the visually-hidden idiom, such as the screen-reader dismiss buttons round a popover.
    // A control of zero size is not hidden: it is a bug, and is reported.
    const hidden = (element: Element) => {
      if (element.closest("[aria-hidden=true], [inert], [hidden]")) return true;
      if (!element.checkVisibility({ visibilityProperty: true, checkVisibilityCSS: true })) return true;
      for (let each = element.parentElement; each; each = each.parentElement) {
        const outer = each.getBoundingClientRect();
        if (outer.width <= 1 && outer.height <= 1 && getComputedStyle(each).overflow === "hidden") return true;
      }
      return false;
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
    // WCAG 2.5.8 exempts a link inside a sentence or block of text: its block holds words besides links.
    const inRunningText = (link: Element) => {
      if (getComputedStyle(link).display !== "inline") return false;
      let block = link.parentElement;
      while (block && getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
      if (!block) return false;
      const copy = block.cloneNode(true) as Element;
      copy.querySelectorAll("a[href], button, svg, [aria-hidden=true]").forEach((each) => each.remove());
      return (copy.textContent ?? "").replace(/[^\p{L}\p{N}]/gu, "").length >= 3;
    };
    return [...document.querySelectorAll(SELECTOR)]
      .filter((element) => {
        if (hidden(element)) return false;
        if (element.closest("[data-touch-target-exempt]")) return false;
        if (element.matches("a[href]") && inRunningText(element)) return false;
        if (big(element)) return false;
        const closest = element.closest("label, [data-touch-target]");
        if (closest && !hidden(closest) && big(closest)) return false;
        // Ruling: calendar day cells at 320px are about 41px wide; the date fields are the equivalent control.
        if (exemptCalendarCells) {
          const cell = element.closest(".dc-calendar-cell")?.getBoundingClientRect();
          if (cell && cell.width >= 40 && cell.height >= 40) return false;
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
