import { render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Sparkline } from "./sparkline.tsx";
import { StatTile } from "./stat-tile.tsx";

describe("StatTile", () => {
  it("shows the label and the value formatted for the locale", () => {
    render(<StatTile label="Visitors" value={12345} />);
    expect(screen.getByText("Visitors")).toBeInTheDocument();
    expect(screen.getByText("12,345")).toBeInTheDocument();
    render(
      <I18nProvider locale="de">
        <StatTile label="Besucher" value={12345} />
      </I18nProvider>,
    );
    expect(screen.getByText("12.345")).toBeInTheDocument();
  });

  it("writes a compact value in the active locale", () => {
    const { container } = render(
      <I18nProvider locale="fr-FR">
        <StatTile label="Visiteurs" value={1234567} compact />
      </I18nProvider>,
    );
    const expected = new Intl.NumberFormat("fr-FR", { notation: "compact", maximumFractionDigits: 1 }).format(1234567);
    expect(container.querySelector(".dc-stat-tile-value")!.textContent).toBe(expected);
  });

  it("shows a text value as it is", () => {
    render(<StatTile label="Bounce rate" value="42%" />);
    expect(screen.getByText("42%")).toBeInTheDocument();
  });

  it("reads a rise by its sign and arrow, not by colour", () => {
    const { container } = render(<StatTile label="Visitors" value={112} delta={0.12} deltaLabel="vs previous 30 days" />);
    const delta = container.querySelector(".dc-stat-tile-delta")!;
    expect(delta).toHaveAttribute("data-direction", "up");
    expect(delta).toHaveTextContent("+12%");
    expect(delta.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByText("vs previous 30 days")).toBeInTheDocument();
  });

  it("reads a fall by its sign and arrow, and does not call it an error", () => {
    const { container } = render(<StatTile label="Visitors" value={92} delta={-0.08} />);
    const delta = container.querySelector(".dc-stat-tile-delta")!;
    expect(delta).toHaveAttribute("data-direction", "down");
    expect(delta).toHaveTextContent(/[-−]8%/);
    expect(delta.querySelector(".dc-badge")).toHaveAttribute("data-tone", "neutral");
  });

  it("says nothing changed for a zero delta", () => {
    const { container } = render(<StatTile label="Visitors" value={100} delta={0} />);
    const delta = container.querySelector(".dc-stat-tile-delta")!;
    expect(delta).toHaveAttribute("data-direction", "flat");
    expect(delta).toHaveTextContent("0%");
    expect(delta.querySelector("svg")).toBeNull();
    expect(delta.textContent).not.toMatch(/[-−–]/);
  });

  it("shows no direction for a change that rounds to zero", () => {
    const { container } = render(<StatTile label="Visitors" value={100} delta={0.004} lowerIsBetter />);
    const delta = container.querySelector(".dc-stat-tile-delta")!;
    expect(delta).toHaveAttribute("data-direction", "flat");
    expect(delta).toHaveTextContent("0%");
    expect(delta.querySelector(".dc-badge")).toHaveAttribute("data-tone", "neutral");
    expect(delta.querySelector("svg")).toBeNull();
    expect(delta.textContent).not.toMatch(/[-−–]/);
  });

  it("draws the good direction in the success tone, either way round", () => {
    const { container } = render(
      <>
        <StatTile label="Visitors" value={1} delta={0.1} />
        <StatTile label="Bounce rate" value={1} delta={-0.1} lowerIsBetter />
        <StatTile label="Bounce rate" value={1} delta={0.1} lowerIsBetter />
      </>,
    );
    const tones = [...container.querySelectorAll(".dc-stat-tile-delta .dc-badge")].map((n) => n.getAttribute("data-tone"));
    expect(tones).toEqual(["success", "success", "neutral"]);
  });

  it("shows no delta without one", () => {
    const { container } = render(<StatTile label="Visitors" value={5} />);
    expect(container.querySelector(".dc-stat-tile-delta")).toBeNull();
  });

  it("hides an optional sparkline from assistive technology, because the text carries the value", async () => {
    const { container } = render(<StatTile label="Visitors" value={5} sparkline={<Sparkline points={[1, 2, 3]} aria-label="Trend" />} />);
    const hidden = container.querySelector(".dc-stat-tile-sparkline")!;
    expect(hidden).toHaveAttribute("aria-hidden", "true");
    expect(hidden.querySelector("svg")).not.toBeNull();
    await expectNoAxeViolations(container);
  });

  it("passes axe with a delta", async () => {
    const { container } = render(<StatTile label="Visitors" value={5} delta={0.2} deltaLabel="vs last week" />);
    await expectNoAxeViolations(container);
  });
});
