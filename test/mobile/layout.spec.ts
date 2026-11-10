import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { openStory, sidewaysOverflow } from "./support.ts";

// AuthLayout and LegalPage between the phone and wide breakpoints (601px to 960px). They stay in one column
// until 960px and sit in two from there. The column widths are recorded, and the screenshots kept, for the
// owner to judge; nothing here fails on how wide the columns are.
const OUT = join(import.meta.dirname, "..", "..", "artifacts", "layout");
mkdirSync(OUT, { recursive: true });

const WIDTHS = [601, 700, 768, 900, 960];
const LAYOUTS = [
  {
    id: "authlayout--with-aside-and-footer",
    columns: { main: ".dc-auth-main", aside: ".dc-auth-aside" },
    pair: [".dc-auth-main", ".dc-auth-aside"],
  },
  {
    id: "legalpage--default",
    columns: { article: ".dc-legal-article", aside: ".dc-legal-aside" },
    // Below 960px the aside's lists join the page's one column; the contents list is the one to look at.
    pair: [".dc-legal-article", ".dc-legal-toc"],
  },
];

for (const { id, columns, pair } of LAYOUTS) {
  for (const width of WIDTHS) {
    test(`${id} at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await openStory(page, id);
      expect(await sidewaysOverflow(page)).toBe(0);
      const widths = await page.evaluate((selectors) => {
        const out: Record<string, number | null> = {};
        for (const [name, selector] of Object.entries(selectors)) {
          const box = document.querySelector(selector)?.getBoundingClientRect();
          out[name] = box ? Math.round(box.width * 10) / 10 : null;
        }
        return out;
      }, columns);
      const boxes = await page.evaluate(
        (selectors) =>
          selectors.map((selector) => {
            const box = document.querySelector(selector)!.getBoundingClientRect();
            return { top: box.top, bottom: box.bottom, left: box.left, right: box.right };
          }),
        pair,
      );
      const [first, second] = boxes as [(typeof boxes)[number], (typeof boxes)[number]];
      const stacked = first.bottom <= second.top + 1 || second.bottom <= first.top + 1;
      const beside = first.right <= second.left + 1 || second.right <= first.left + 1;
      if (width < 960) expect(stacked, "one column").toBe(true);
      else expect(beside && !stacked, "two columns").toBe(true);
      writeFileSync(join(OUT, `${id}-${width}.json`), JSON.stringify({ id, width, columns: widths }));
      await page.screenshot({ path: join(OUT, `${id}-${width}.png`), fullPage: true });
      await context.close();
    });
  }
}
