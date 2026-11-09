import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Breadcrumbs } from "./breadcrumbs.tsx";

const CSS = readFileSync(join(import.meta.dirname, "breadcrumbs.css"), "utf8");

const TRAIL = [
  { label: "Projects", href: "/projects" },
  { label: "Marketing site", href: "/projects/site" },
  { label: "Funnels" },
];

describe("Breadcrumbs", () => {
  it("is a navigation named from the library's own words", () => {
    render(<Breadcrumbs items={TRAIL} />);
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
  });

  it.each([
    ["fr", "Fil d’Ariane"],
    ["es", "Ruta de navegación"],
    ["pt", "Trilha de navegação"],
    ["de", "Brotkrumennavigation"],
  ])("names the navigation in %s", (locale, name) => {
    render(
      <I18nProvider locale={locale}>
        <Breadcrumbs items={TRAIL} />
      </I18nProvider>,
    );
    expect(screen.getByRole("navigation", { name })).toBeInTheDocument();
  });

  it("lets a caller override the name", () => {
    render(<Breadcrumbs items={TRAIL} label="You are here" />);
    expect(screen.getByRole("navigation", { name: "You are here" })).toBeInTheDocument();
  });

  it("links the earlier items and keeps the last as the current page, not a link", () => {
    render(<Breadcrumbs items={TRAIL} />);
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["Projects", "Marketing site"]);
    const current = screen.getByText("Funnels");
    expect(current).toHaveAttribute("aria-current", "page");
    expect(current.closest("a")).toBeNull();
  });

  it("never links the current page, even when it has an href", () => {
    render(
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Here", href: "/here" },
        ]}
      />,
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByText("Here")).toHaveAttribute("aria-current", "page");
  });

  it("shows an earlier item without an href as plain text", () => {
    render(<Breadcrumbs items={[{ label: "Account" }, { label: "Billing" }]} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("Account")).not.toHaveAttribute("aria-current");
    expect(screen.getByText("Billing")).toHaveAttribute("aria-current", "page");
  });

  it("hides the separators from assistive technology", () => {
    const { container } = render(<Breadcrumbs items={TRAIL} />);
    const separators = container.querySelectorAll(".dc-breadcrumb-separator");
    expect(separators).toHaveLength(2);
    for (const separator of separators) expect(separator).toHaveAttribute("aria-hidden", "true");
  });

  it("moves between links with Tab", async () => {
    const user = userEvent.setup();
    render(<Breadcrumbs items={TRAIL} />);
    await user.tab();
    expect(within(screen.getByRole("navigation")).getByRole("link", { name: "Projects" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Marketing site" })).toHaveFocus();
  });

  it("separates every item but the last, whether or not it has an href", () => {
    const { container } = render(
      <Breadcrumbs items={[{ label: "Projects", href: "/p" }, { label: "Account" }, { label: "Billing" }]} />,
    );
    const items = [...container.querySelectorAll(".dc-breadcrumb")];
    expect(items.map((item) => item.querySelector(".dc-breadcrumb-separator") !== null)).toEqual([true, true, false]);
  });

  it("passes axe", async () => {
    const { container } = render(<Breadcrumbs items={TRAIL} />);
    await expectNoAxeViolations(container);
  });
});

describe("Breadcrumbs CSS", () => {
  it("flips the separator in right-to-left text", () => {
    expect(CSS).toMatch(/\.dc-breadcrumb-separator:dir\(rtl\)\s*\{[^}]*scaleX\(-1\)/);
  });

  it("wraps on a narrow screen rather than scrolling the page", () => {
    expect(CSS).toMatch(/\.dc-breadcrumbs-list\s*\{[^}]*flex-wrap:\s*wrap/);
  });

  it("reaches the touch target under a coarse pointer", () => {
    const block = CSS.slice(CSS.indexOf("@media (pointer: coarse)"));
    expect(block).toMatch(/\.dc-breadcrumb-link[^}]*min-block-size:\s*var\(--dc-touch-target\)/);
  });

  it("draws the focus ring with an outline in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/outline-color:\s*Highlight/);
  });

  it("uses no literal colours", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });
});
