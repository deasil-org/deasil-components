import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { Inbox } from "lucide-react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Button } from "../button/index.ts";
import { EmptyState } from "./empty-state.tsx";

const CSS = readFileSync(join(import.meta.dirname, "empty-state.css"), "utf8");

describe("EmptyState", () => {
  it("shows a title, a description and an action, and passes axe", async () => {
    const { container } = render(
      <EmptyState
        icon={Inbox}
        title="No events yet"
        description="Events appear here once your site sends some."
        action={<Button>Install</Button>}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "No events yet" })).toBeInTheDocument();
    expect(screen.getByText("Events appear here once your site sends some.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Install" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("hides the icon from assistive technology", () => {
    const { container } = render(<EmptyState icon={Inbox} title="None" />);
    expect(container.querySelector(".dc-empty-icon")).toHaveAttribute("aria-hidden", "true");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it.each([1, 2, 3, 4, 5, 6] as const)("takes heading level %s", (level) => {
    render(<EmptyState title="None" headingLevel={level} />);
    expect(screen.getByRole("heading", { level })).toBeInTheDocument();
  });

  it("leaves out what it is not given", () => {
    const { container } = render(<EmptyState title="None" />);
    expect(container.querySelector(".dc-empty-icon")).toBeNull();
    expect(container.querySelector(".dc-empty-description")).toBeNull();
    expect(container.querySelector(".dc-empty-action")).toBeNull();
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(CSS.trimStart().startsWith("@layer dc.components {")).toBe(true);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});
