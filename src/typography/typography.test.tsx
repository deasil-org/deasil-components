import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Code } from "./code.tsx";
import { Eyebrow } from "./eyebrow.tsx";
import { Heading, type HeadingLevel, type HeadingSize } from "./heading.tsx";
import { Prose } from "./prose.tsx";
import { Text, type TextSize, type TextWeight } from "./text.tsx";

describe("Heading", () => {
  it("keeps the level and the visual size independent", () => {
    render(
      <Heading level={2} size="display">
        Title
      </Heading>,
    );
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading.tagName).toBe("H2");
    expect(heading).toHaveAttribute("data-size", "display");
  });

  it.each<[HeadingLevel, HeadingSize]>([
    [1, "3xl"],
    [2, "2xl"],
    [3, "xl"],
    [4, "lg"],
    [5, "md"],
    [6, "md"],
  ])("level %s defaults to size %s", (level, size) => {
    render(<Heading level={level}>Title</Heading>);
    expect(screen.getByRole("heading", { level })).toHaveAttribute("data-size", size);
  });

  it.each<HeadingSize>(["sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "display"])(
    "renders data-size %s",
    (size) => {
      render(
        <Heading level={3} size={size}>
          Title
        </Heading>,
      );
      expect(screen.getByRole("heading")).toHaveAttribute("data-size", size);
    },
  );

  it("passes id and className through", () => {
    render(
      <Heading level={1} id="top" className="mine">
        Title
      </Heading>,
    );
    const heading = screen.getByRole("heading");
    expect(heading).toHaveAttribute("id", "top");
    expect(heading).toHaveClass("dc-heading", "mine");
  });
});

describe("Text", () => {
  it("renders a paragraph at md, not muted", () => {
    render(<Text>Body</Text>);
    const text = screen.getByText("Body");
    expect(text.tagName).toBe("P");
    expect(text).toHaveAttribute("data-size", "md");
    expect(text).not.toHaveAttribute("data-muted");
    expect(text).not.toHaveAttribute("data-weight");
  });

  it.each(["p", "span", "div"] as const)("renders as %s", (as) => {
    render(<Text as={as}>Body</Text>);
    expect(screen.getByText("Body").tagName).toBe(as.toUpperCase());
  });

  it.each<TextSize>(["xs", "sm", "md", "lg"])("renders data-size %s", (size) => {
    render(<Text size={size}>Body</Text>);
    expect(screen.getByText("Body")).toHaveAttribute("data-size", size);
  });

  it.each<TextWeight>(["regular", "medium", "semibold", "bold"])("renders data-weight %s", (weight) => {
    render(<Text weight={weight}>Body</Text>);
    expect(screen.getByText("Body")).toHaveAttribute("data-weight", weight);
  });

  it("marks muted text", () => {
    render(<Text muted>Body</Text>);
    expect(screen.getByText("Body")).toHaveAttribute("data-muted");
  });
});

describe("Code and Eyebrow", () => {
  it("renders inline code", () => {
    render(<Code>npm i</Code>);
    expect(screen.getByText("npm i").tagName).toBe("CODE");
  });

  it("renders an eyebrow", () => {
    render(<Eyebrow>Features</Eyebrow>);
    expect(screen.getByText("Features")).toHaveClass("dc-eyebrow");
  });
});

describe("Prose", () => {
  it("stays within the measure", () => {
    // jsdom cannot lay text out, so check the rule that sets the limit.
    const css = readFileSync(join(import.meta.dirname, "prose.css"), "utf8");
    const rule = css.match(/\.dc-prose\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(rule).toMatch(/max-inline-size:\s*var\(--dc-layout-measure\)/);
    render(<Prose>Long text</Prose>);
    expect(screen.getByText("Long text")).toHaveClass("dc-prose");
  });
});

describe("accessibility", () => {
  it("passes axe", async () => {
    const { container } = render(
      <main>
        <Eyebrow>Section</Eyebrow>
        <Heading level={1}>Title</Heading>
        <Text muted>
          Body with <Code>code</Code>
        </Text>
        <Prose>
          <h2>Heading</h2>
          <p>
            Text with <a href="/x">a link</a>.
          </p>
          <ul>
            <li>One</li>
          </ul>
        </Prose>
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});
