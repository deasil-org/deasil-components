import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BarChart3, Settings } from "lucide-react";
import { I18nProvider } from "react-aria-components";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { AppShell, type AppShellNavItem } from "./app-shell.tsx";

// The shell draws both layouts and CSS shows one; jsdom applies no CSS, so both banners count here.
const BOTH_LAYOUTS = ["landmark-no-duplicate-banner", "landmark-unique"];

const CSS = readFileSync(join(import.meta.dirname, "app-shell.css"), "utf8");

function mockMedia(matches: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}
afterEach(() => vi.unstubAllGlobals());

/** The body of the first rule for `selector`. */
function rule(selector: string): string {
  const escaped = selector.replace(/[.[\]"=()]/g, "\\$&");
  return new RegExp(`${escaped}\\s*\\{([^}]*)\\}`).exec(CSS)?.[1] ?? "";
}

/** The inside of the first `@media` block that starts with `query`. */
function media(query: string): string {
  const start = CSS.indexOf(`@media ${query}`);
  if (start < 0) return "";
  return CSS.slice(start, CSS.indexOf("\n  }\n", start));
}

const NAV: AppShellNavItem[] = [
  { id: "overview", label: "Overview", href: "/overview", current: true },
  { id: "reports", label: "Reports", href: "/reports", icon: BarChart3 },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
    children: [
      { id: "general", label: "General", href: "/settings/general" },
      { id: "members", label: "Members", href: "/settings/members", current: true },
    ],
  },
];

const shell = (props: Record<string, unknown> = {}) => (
  <AppShell
    logo={<a href="/">Acme</a>}
    navLabel="Main"
    nav={NAV}
    header={<p>Header slot</p>}
    banner={<p>Banner slot</p>}
    sidebarFooter={<p>Footer slot</p>}
    {...props}
  >
    <p>Page content</p>
  </AppShell>
);

describe("AppShell, wide", () => {
  it("lays out the logo, navigation, footer, header, banner and content", () => {
    render(shell());
    const main = screen.getByRole("main");
    expect(main).toHaveTextContent("Page content");
    expect(main).toHaveTextContent("Banner slot");
    expect(screen.getByText("Header slot")).toBeInTheDocument();
    expect(screen.getByText("Footer slot")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Acme" })).toHaveLength(2);
  });

  it("has one navigation landmark, named by the caller", () => {
    render(shell());
    const navs = screen.getAllByRole("navigation");
    expect(navs).toHaveLength(1);
    expect(navs[0]).toHaveAccessibleName("Main");
  });

  it("marks the current page, and lists children in a sub-list", () => {
    render(shell());
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(within(nav).getByRole("link", { name: "Reports" })).not.toHaveAttribute("aria-current");
    const settings = within(nav).getByRole("link", { name: "Settings" });
    const sub = settings.closest("li")!.querySelector("ul")!;
    expect(within(sub).getAllByRole("link").map((l) => l.textContent)).toEqual(["General", "Members"]);
    expect(within(sub).getByRole("link", { name: "Members" })).toHaveAttribute("aria-current", "page");
  });

  it("hides icons from assistive technology; the label is the text", () => {
    render(shell());
    const link = screen.getByRole("link", { name: "Reports" });
    expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(link).toHaveAccessibleName("Reports");
  });

  it("puts the skip link first and focus on the main landmark when it is used", async () => {
    const user = userEvent.setup();
    render(shell());
    await user.tab();
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveFocus();
    const main = screen.getByRole("main");
    expect(skip.getAttribute("href")).toBe(`#${main.id}`);
    expect(main).toHaveAttribute("tabindex", "-1");
    await user.keyboard("{Enter}");
    expect(main).toHaveFocus();
  });

  it.each([
    ["fr", "Aller au contenu"],
    ["es", "Saltar al contenido"],
    ["pt", "Ir para o conteúdo"],
    ["de", "Zum Inhalt springen"],
  ])("words the skip link in %s", (locale, name) => {
    render(<I18nProvider locale={locale}>{shell()}</I18nProvider>);
    expect(screen.getByRole("link", { name })).toBeInTheDocument();
  });

  it("passes axe", async () => {
    const { container } = render(shell());
    await expectNoAxeViolations(container, BOTH_LAYOUTS);
  });
});

describe("AppShell, narrow", () => {
  it("has a menu button that opens the navigation in a drawer from the start", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(shell());
    expect(screen.getAllByText("Acme")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(dialog.closest(".dc-drawer")).toHaveAttribute("data-placement", "start");
    const nav = within(dialog).getByRole("navigation", { name: "Main" });
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute("aria-current", "page");
    expect(within(dialog).getByText("Footer slot")).toBeInTheDocument();
  });

  it("labels the menu button in the active language", () => {
    mockMedia(true);
    render(<I18nProvider locale="de">{shell()}</I18nProvider>);
    expect(screen.getByRole("button", { name: "Menü" })).toBeInTheDocument();
  });

  it("closes on Escape and returns focus to the menu button", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(shell());
    const button = screen.getByRole("button", { name: "Menu" });
    await user.click(button);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(button).toHaveFocus());
  });

  it("closes when a link in it is chosen", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(shell({ nav: [{ id: "a", label: "Stay", href: "#stay" }] }));
    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(screen.getByRole("link", { name: "Stay" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("keeps the skip link first and the main landmark", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    render(shell());
    await user.tab();
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveFocus();
    expect(screen.getByRole("main")).toHaveTextContent("Page content");
  });

  it("passes axe, closed and open", async () => {
    mockMedia(true);
    const user = userEvent.setup();
    const { container } = render(shell());
    await expectNoAxeViolations(container, BOTH_LAYOUTS);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    await expectNoAxeViolations(document.body, BOTH_LAYOUTS);
  });
});

describe("AppShell, drawing both layouts and letting CSS choose", () => {
  it("serves the phone bar and the sidebar together, so the first paint needs no script", () => {
    const html = renderToString(shell());
    expect(html).toContain("dc-shell-topbar");
    expect(html).toContain("dc-shell-sidebar");
    expect(html).toContain("dc-shell-menu");
    // The drawer's navigation is not drawn until it opens: one navigation in the page.
    expect(html.match(/<nav /g)).toHaveLength(1);
  });

  it("hides the sidebar at 600px and narrower, and the phone bar above it", () => {
    expect(media("(max-width: 600px)")).toMatch(/\.dc-shell-sidebar\s*\{[^}]*display:\s*none/);
    expect(media("(max-width: 600px)")).toMatch(/\.dc-shell-topbar\s*\{[^}]*display:\s*flex/);
    expect(rule(".dc-shell-topbar")).toMatch(/display:\s*none/);
  });

  it("does not reopen the drawer when the screen goes wide and narrow again", async () => {
    let narrow = true;
    const listeners: (() => void)[] = [];
    vi.stubGlobal(
      "matchMedia",
      vi.fn((query: string) => ({
        get matches() {
          return narrow;
        },
        media: query,
        addEventListener: (_: string, fn: () => void) => listeners.push(fn),
        removeEventListener: vi.fn(),
      })),
    );
    const user = userEvent.setup();
    render(shell());
    await user.click(screen.getByRole("button", { name: "Menu" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    narrow = false;
    act(() => listeners.forEach((fn) => fn()));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    narrow = true;
    act(() => listeners.forEach((fn) => fn()));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("draws the header slot beside the phone bar", () => {
    mockMedia(true);
    render(shell());
    expect(screen.getByText("Header slot")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Menu" })).toBeInTheDocument();
  });
});

describe("AppShell's CSS", () => {
  it("keeps the header slot below the phone bar when both stick", () => {
    expect(rule(".dc-shell")).toMatch(/--dc-shell-topbar-size:/);
    expect(rule(".dc-shell-topbar")).toMatch(/block-size:\s*var\(--dc-shell-topbar-size\)/);
    expect(media("(max-width: 600px)")).toMatch(/\.dc-shell-header\s*\{[^}]*inset-block-start:\s*var\(--dc-shell-topbar-size\)/);
  });

  it("gives a hovered link a cue in forced colours, and no redundant border colours", () => {
    const forced = media("(forced-colors: active)");
    expect(forced).toMatch(/\[data-hovered\][^{]*\{[^}]*(outline|border)[^}]*(CanvasText|Highlight)/);
    expect(forced).not.toMatch(/border-color/);
  });

  it("sticks the sidebar and header far below the overlay layer", () => {
    for (const selector of [".dc-shell-sidebar", ".dc-shell-header"]) {
      const body = rule(selector);
      expect(body, selector).toMatch(/position:\s*sticky/);
      const z = /z-index:\s*(\d+)/.exec(body);
      if (z) expect(Number(z[1])).toBeLessThan(1000);
    }
    expect(CSS).not.toMatch(/z-index:\s*\d{4,}/);
  });

  it("is one column at 600px and narrower", () => {
    expect(media("(max-width: 600px)")).toMatch(/\.dc-shell\s*\{[^}]*display:\s*block/);
  });

  it("holds the layout to the width, with long labels broken rather than pushed out", () => {
    expect(rule(".dc-shell-body")).toMatch(/min-inline-size:\s*0/);
    expect(rule(".dc-shell-link")).toMatch(/overflow-wrap:\s*anywhere/);
  });

  it("makes links and the menu button at least the touch target under a coarse pointer", () => {
    const coarse = media("(pointer: coarse)");
    expect(coarse).toMatch(/\.dc-shell-link[^{]*\{[^}]*min-block-size:\s*var\(--dc-touch-target\)/);
    expect(coarse).toMatch(/\.dc-shell-menu[^{]*\{[^}]*min-inline-size:\s*var\(--dc-touch-target\)/);
    expect(coarse).toMatch(/\.dc-shell-skip[^{]*\{[^}]*min-block-size:\s*var\(--dc-touch-target\)/);
  });

  it("marks the current item without a background in forced colours", () => {
    const forced = media("(forced-colors: active)");
    expect(forced).toMatch(/\[aria-current="page"\]/);
    expect(forced).toMatch(/Highlight\b/);
    expect(forced).toMatch(/HighlightText/);
    // System colours are kept as they are; opting out would let the theme's focus colour back in.
    expect(forced).not.toMatch(/forced-color-adjust:\s*none/);
  });

  it("reads tokens only, with no colour of its own", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(CSS).toMatch(/^@layer dc\.components/m);
  });
});
