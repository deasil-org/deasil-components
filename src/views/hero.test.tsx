import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Hero } from "./hero.tsx";

const CSS = readFileSync(join(import.meta.dirname, "hero.css"), "utf8");

const hero = (props: Record<string, unknown> = {}) => (
  <Hero
    eyebrow="New"
    title="Reports your team reads"
    description="One place for the numbers."
    actions={<a href="/start">Get started</a>}
    media={<img src="data:," alt="A dashboard" />}
    {...props}
  />
);

describe("Hero", () => {
  it("makes the title the page's level-one heading", () => {
    render(hero());
    expect(screen.getByRole("heading", { level: 1, name: "Reports your team reads" })).toBeInTheDocument();
  });

  it("draws the eyebrow, description, actions and media, and leaves out what is not given", () => {
    const { rerender } = render(hero());
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByText("One place for the numbers.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get started" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "A dashboard" })).toBeInTheDocument();
    rerender(hero({ eyebrow: undefined, description: undefined, actions: undefined, media: undefined }));
    expect(screen.queryByText("New")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
    expect(document.querySelector(".dc-hero")).toHaveAttribute("data-media", "false");
  });

  it("passes axe", async () => {
    const { container } = render(<main>{hero()}</main>);
    await expectNoAxeViolations(container);
  });

  it("stacks the media below the text at 600px and narrower, by CSS", () => {
    const narrow = CSS.slice(CSS.indexOf("@media (max-width: 600px)"));
    expect(narrow).toMatch(/\.dc-hero\[data-media="true"\]\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  });

  it("steps the title down on a phone with a rule that outranks the heading's size rule", () => {
    const narrow = CSS.slice(CSS.indexOf("@media (max-width: 600px)"));
    // Three classes and an attribute against the heading's one class and attribute, so stylesheet order does not decide it.
    expect(narrow).toMatch(
      /\.dc-hero\s+\.dc-hero-title\.dc-heading\[data-size\]\s*\{[^}]*font-size:\s*var\(--dc-text-3xl\)/,
    );
  });

  it("breaks long words so 320px never scrolls sideways", () => {
    expect(CSS).toMatch(/\.dc-hero-title\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(CSS).toMatch(/\.dc-hero-description\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(CSS).toMatch(/\.dc-hero-media\s*\{[^}]*min-inline-size:\s*0/);
    expect(CSS).toMatch(/\.dc-hero-media\s+img[^{]*\{[^}]*max-inline-size:\s*100%/);
  });
});
