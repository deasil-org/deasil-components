import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { openStory, sidewaysOverflow } from "./support.ts";

// AuthLayout and LegalPage between the phone and wide breakpoints (601px to 960px). The column widths are
// recorded, and the screenshots kept, for the owner to judge; nothing here fails on how the columns look.
const OUT = join(import.meta.dirname, "..", "..", "artifacts", "layout");
mkdirSync(OUT, { recursive: true });

const WIDTHS = [601, 700, 768, 900, 960];
const LAYOUTS = [
  { id: "authlayout--with-aside-and-footer", columns: { main: ".dc-auth-main", aside: ".dc-auth-aside" } },
  { id: "legalpage--default", columns: { article: ".dc-legal-article", aside: ".dc-legal-aside" } },
];

for (const { id, columns } of LAYOUTS) {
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
      writeFileSync(join(OUT, `${id}-${width}.json`), JSON.stringify({ id, width, columns: widths }));
      await page.screenshot({ path: join(OUT, `${id}-${width}.png`), fullPage: true });
      await context.close();
    });
  }
}
