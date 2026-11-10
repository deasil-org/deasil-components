import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Breadcrumbs } from "../breadcrumbs/index.ts";
import { PageHeader } from "./page-header.tsx";

const CSS = readFileSync(join(import.meta.dirname, "page-header.css"), "utf8");

describe("PageHeader", () => {
  it("is the page's level-one heading", () => {
    render(<PageHeader title="Reports" />);
    expect(screen.getByRole("heading", { level: 1, name: "Reports" })).toBeInTheDocument();
  });

  it("shows the eyebrow, description, breadcrumbs and actions when given", () => {
    render(
      <PageHeader
        title="Reports"
        eyebrow="Overview"
        description="Everything that happened this week."
        breadcrumbs={<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reports" }]} />}
        actions={<button type="button">Export</button>}
      />,
    );
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("Everything that happened this week.")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Export" })).toBeInTheDocument();
  });

  it("draws nothing for what it is not given", () => {
    const { container } = render(<PageHeader title="Reports" />);
    expect(container.querySelector(".dc-page-header-actions")).toBeNull();
    expect(container.querySelector(".dc-page-header-description")).toBeNull();
    expect(container.querySelector(".dc-eyebrow")).toBeNull();
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("puts the breadcrumbs above the title and the actions after it", () => {
    const { container } = render(
      <PageHeader title="Reports" breadcrumbs={<nav aria-label="Trail">Trail</nav>} actions={<button type="button">Go</button>} />,
    );
    const order = [...container.querySelectorAll("nav, h1, button")].map((el) => el.tagName);
    expect(order).toEqual(["NAV", "H1", "BUTTON"]);
  });

  it("is a header, with the actions in it", () => {
    const { container } = render(<PageHeader title="Reports" actions={<button type="button">Go</button>} />);
    const header = container.querySelector<HTMLElement>("header.dc-page-header")!;
    expect(within(header).getByRole("button", { name: "Go" })).toBeInTheDocument();
  });

  it("passes axe", async () => {
    const { container } = render(
      <PageHeader
        title="Reports"
        eyebrow="Overview"
        description="Text"
        breadcrumbs={<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reports" }]} />}
        actions={<button type="button">Export</button>}
      />,
    );
    await expectNoAxeViolations(container);
  });
});

describe("PageHeader's CSS", () => {
  it("wraps the actions below the title at 600px and narrower", () => {
    const start = CSS.indexOf("@media (max-width: 600px)");
    expect(start).toBeGreaterThan(-1);
    expect(CSS.slice(start)).toMatch(/\.dc-page-header-actions\s*\{[^}]*(inline-size:\s*100%|flex-basis:\s*100%)/);
    expect(/\.dc-page-header\s*\{([^}]*)\}/.exec(CSS)?.[1]).toMatch(/flex-wrap:\s*wrap/);
  });

  it("lets the title break rather than push the page sideways", () => {
    expect(CSS).toMatch(/overflow-wrap:\s*anywhere/);
    expect(/\.dc-page-header-main\s*\{([^}]*)\}/.exec(CSS)?.[1]).toMatch(/min-inline-size:\s*0/);
  });

  it("reads tokens only", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    expect(CSS).toMatch(/^@layer dc\.components/m);
  });
});
