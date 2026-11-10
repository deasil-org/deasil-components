import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { PricingTable } from "./pricing-table.tsx";

const CSS = readFileSync(join(import.meta.dirname, "pricing-table.css"), "utf8");

const plans = [
  {
    id: "free",
    name: "Starter",
    price: "0",
    period: "per month",
    description: "To try it.",
    features: ["One project", "Weekly report"],
    action: <a href="/start">Start</a>,
  },
  {
    id: "team",
    name: "Team",
    price: <strong>29</strong>,
    period: "per month",
    features: ["Ten projects", "Daily report", "Shared access"],
    action: <a href="/team">Choose Team</a>,
    highlighted: true,
  },
];

describe("PricingTable", () => {
  it("lists the plans, each titled by a level-three heading", () => {
    render(<PricingTable plans={plans} />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Starter", "Team"]);
  });

  it("accepts a heading level", () => {
    render(<PricingTable plans={plans} headingLevel={2} />);
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(2);
  });

  it("draws the price as the caller wrote it, with its period and description", () => {
    render(<PricingTable plans={plans} />);
    const team = screen.getByRole("heading", { name: "Team" }).closest("li")!;
    expect(within(team).getByText("29").tagName).toBe("STRONG");
    expect(within(team).getByText("per month")).toBeInTheDocument();
    expect(screen.getByText("To try it.")).toBeInTheDocument();
  });

  it("holds the price in a div, so a price with block content stays valid", () => {
    render(<PricingTable plans={[{ ...plans[0]!, price: <div>0</div> }]} />);
    const price = document.querySelector(".dc-plan-price")!;
    expect(price.tagName).toBe("DIV");
    expect(price.querySelector("p")).toBeNull();
  });

  it("makes each feature list a real list, with decorative checks", () => {
    const { container } = render(<PricingTable plans={plans} />);
    const team = screen.getByRole("heading", { name: "Team" }).closest("li")!;
    const features = within(team).getAllByRole("list");
    expect(features).toHaveLength(1);
    expect(within(features[0]!).getAllByRole("listitem").map((i) => i.textContent)).toEqual([
      "Ten projects",
      "Daily report",
      "Shared access",
    ]);
    const checks = container.querySelectorAll("svg");
    expect(checks).toHaveLength(5);
    for (const check of checks) expect(check).toHaveAttribute("aria-hidden", "true");
  });

  it("renders each plan's action", () => {
    render(<PricingTable plans={plans} />);
    expect(screen.getByRole("link", { name: "Start" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Choose Team" })).toBeInTheDocument();
  });

  it("labels the highlighted plan in words, not by colour alone", () => {
    render(<PricingTable plans={plans} />);
    const team = screen.getByRole("heading", { name: "Team" }).closest("li")!;
    expect(team).toHaveAttribute("data-highlighted", "true");
    expect(within(team).getByText("Recommended")).toBeInTheDocument();
    expect(screen.getAllByText("Recommended")).toHaveLength(1);
  });

  it("lets a prop override the label, and writes it in the active language", () => {
    const { unmount } = render(<PricingTable plans={plans} recommendedLabel="Most popular" />);
    expect(screen.getByText("Most popular")).toBeInTheDocument();
    unmount();
    render(
      <I18nProvider locale="de">
        <PricingTable plans={plans} />
      </I18nProvider>,
    );
    expect(screen.getByText("Empfohlen")).toBeInTheDocument();
  });

  it("passes axe", async () => {
    const { container } = render(
      <main>
        <PricingTable plans={plans} />
      </main>,
    );
    await expectNoAxeViolations(container);
  });

  it("stacks the plans in one column at 600px and narrower, by CSS", () => {
    const narrow = CSS.slice(CSS.indexOf("@media (max-width: 600px)"));
    expect(narrow).toMatch(/\.dc-pricing\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  });

  it("breaks long words", () => {
    for (const name of ["dc-plan-name", "dc-plan-price", "dc-plan-description", "dc-plan-feature"])
      expect(CSS).toMatch(new RegExp(`\\.${name}[^{]*\\{[^}]*overflow-wrap:\\s*anywhere`));
  });

  it("draws every card, and the highlighted one, with a border in forced colours", () => {
    const forced = CSS.slice(CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/\.dc-plan\s*\{[^}]*border-color:\s*CanvasText/);
    expect(forced).toMatch(/\.dc-plan\[data-highlighted="true"\]\s*\{[^}]*border-color:\s*Highlight/);
    expect(forced).toMatch(/\.dc-plan-flag\s*\{[^}]*border:[^;]*(ButtonText|Highlight|CanvasText)/);
  });
});
