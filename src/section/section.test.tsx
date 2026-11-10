import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Container, Section } from "./section.tsx";

const CSS = readFileSync(join(import.meta.dirname, "section.css"), "utf8");

describe("Container", () => {
  it("wraps its children and passes through div props", () => {
    render(
      <Container data-testid="c" className="extra">
        Inside
      </Container>,
    );
    expect(screen.getByTestId("c")).toHaveClass("dc-container", "extra");
    expect(screen.getByTestId("c")).toHaveTextContent("Inside");
  });

  it("centres at the page width with a gutter from tokens and the safe area", () => {
    expect(CSS).toMatch(/\.dc-container\s*\{[^}]*max-inline-size:\s*var\(--dc-layout-page\)/);
    expect(CSS).toMatch(/\.dc-container\s*\{[^}]*margin-inline:\s*auto/);
    expect(CSS).toMatch(/max\(var\(--dc-space-5\),\s*env\(safe-area-inset-left/);
    expect(CSS).toMatch(/max\(var\(--dc-space-5\),\s*env\(safe-area-inset-right/);
  });

  it("keeps a gutter of at least 16px, with the safe area, on a narrow screen", () => {
    const start = CSS.indexOf("@media (max-width: 600px)");
    expect(start).toBeGreaterThan(-1);
    const narrow = CSS.slice(start);
    expect(narrow).toMatch(/max\(var\(--dc-space-4\),\s*env\(safe-area-inset-left/);
    expect(narrow).toMatch(/max\(var\(--dc-space-4\),\s*env\(safe-area-inset-right/);
  });

  it("uses no literal colours", () => {
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(|hsl\(/i);
  });
});

describe("Section", () => {
  it("is a plain band holding its children in a Container", () => {
    render(<Section data-testid="s">Content</Section>);
    const section = screen.getByTestId("s");
    expect(section.tagName).toBe("SECTION");
    expect(section).toHaveClass("dc-section");
    expect(section).toHaveAttribute("data-surface", "plain");
    expect(section.firstElementChild).toHaveClass("dc-container");
    expect(section).toHaveTextContent("Content");
  });

  it("renders the raised surface", () => {
    render(<Section surface="raised" data-testid="s" />);
    expect(screen.getByTestId("s")).toHaveAttribute("data-surface", "raised");
  });

  it("names itself by a heading whose level is a prop", () => {
    render(
      <Section heading="Pricing" headingLevel={3}>
        Plans
      </Section>,
    );
    const heading = screen.getByRole("heading", { level: 3, name: "Pricing" });
    expect(heading).toHaveClass("dc-section-heading");
    expect(screen.getByRole("region", { name: "Pricing" })).toBeInTheDocument();
  });

  it("defaults the heading to level 2", () => {
    render(<Section heading="Pricing" />);
    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
  });

  it("is not a region without a heading or a name", () => {
    render(<Section>Plain</Section>);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("keeps a given aria-labelledby", () => {
    render(
      <>
        <h2 id="mine">Mine</h2>
        <Section aria-labelledby="mine" />
      </>,
    );
    expect(screen.getByRole("region", { name: "Mine" })).toBeInTheDocument();
  });

  it("keeps two sections' heading ids apart", () => {
    const { container } = render(
      <>
        <Section heading="A" />
        <Section heading="B" />
      </>,
    );
    const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
    expect(ids).toHaveLength(2);
    expect(new Set(ids).size).toBe(2);
  });

  it("passes axe", async () => {
    const { container } = render(
      <main>
        <Section heading="Pricing" surface="raised">
          Plans
        </Section>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
