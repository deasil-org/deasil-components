import { render, screen } from "@testing-library/react";
import { Search } from "lucide-react";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Icon } from "./icon.tsx";

describe("Icon", () => {
  it("is hidden from the accessibility tree without a label", () => {
    const { container } = render(<Icon icon={Search} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
    expect(svg).not.toHaveAttribute("role");
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("is named with a label", () => {
    render(<Icon icon={Search} label="Search" />);
    const icon = screen.getByRole("img", { name: "Search" });
    expect(icon).not.toHaveAttribute("aria-hidden");
  });

  it.each([
    ["sm", "16"],
    ["md", "20"],
    ["lg", "24"],
  ] as const)("size %s draws %spx", (size, pixels) => {
    const { container } = render(<Icon icon={Search} size={size} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("width", pixels);
    expect(svg).toHaveAttribute("height", pixels);
    expect(svg).toHaveAttribute("data-size", size);
  });

  it("defaults to md, strokes at 1.75 and draws in currentColor", () => {
    const { container } = render(<Icon icon={Search} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("width", "20");
    expect(svg).toHaveAttribute("stroke-width", "1.75");
    expect(svg).toHaveAttribute("stroke", "currentColor");
  });

  it("passes axe", async () => {
    const { container } = render(
      <p>
        <Icon icon={Search} /> <Icon icon={Search} label="Search" />
      </p>,
    );
    await expectNoAxeViolations(container);
  });
});
