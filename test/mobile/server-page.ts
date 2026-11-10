import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { createServer } from "vite";

const ROOT = join(import.meta.dirname, "..", "..");

function stylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return stylesheets(path);
    return name.endsWith(".css") ? [path] : [];
  });
}

/**
 * A page of server-rendered markup with the library's own stylesheets and the
 * AnalyticsTrend theme, as a product would send it. Nothing in it runs script.
 */
export async function serverPage(entry: string): Promise<string> {
  const vite = await createServer({
    root: ROOT,
    appType: "custom",
    logLevel: "error",
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  try {
    const module = (await vite.ssrLoadModule(entry)) as { markup: () => string };
    const css = [
      join(ROOT, "styles", "base.css"),
      join(ROOT, "themes", "analyticstrend.css"),
      ...stylesheets(join(ROOT, "src")),
    ]
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body>${module.markup()}</body></html>`;
  } finally {
    await vite.close();
  }
}
