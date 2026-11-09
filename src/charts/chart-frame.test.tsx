import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Button } from "../button/index.ts";
import { ChartFrame } from "./chart-frame.tsx";

const CSS = readFileSync(join(import.meta.dirname, "charts.css"), "utf8");
const chart = <svg data-testid="chart" aria-hidden="true" />;

describe("ChartFrame", () => {
  it("is a region named by its title, and shows the chart when ready", async () => {
    const { container } = render(
      <ChartFrame title="Visitors" status="ready">
        {chart}
      </ChartFrame>,
    );
    expect(screen.getByRole("region", { name: "Visitors" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Visitors" })).toBeInTheDocument();
    expect(screen.getByTestId("chart")).toBeInTheDocument();
    expect(screen.getByRole("region")).not.toHaveAttribute("aria-busy", "true");
    await expectNoAxeViolations(container);
  });

  it("shows a skeleton and marks the region busy while loading", () => {
    const { container } = render(
      <ChartFrame title="Visitors" status="loading">
        {chart}
      </ChartFrame>,
    );
    expect(screen.getByRole("region")).toHaveAttribute("aria-busy", "true");
    expect(container.querySelector(".dc-skeleton")).not.toBeNull();
    expect(screen.queryByTestId("chart")).toBeNull();
    expect(screen.getByText("Loading")).toBeInTheDocument();
  });

  it("says no data when empty, and takes its own empty state", () => {
    const { rerender } = render(
      <ChartFrame title="Visitors" status="empty">
        {chart}
      </ChartFrame>,
    );
    expect(screen.getByText("No data")).toBeInTheDocument();
    expect(screen.queryByTestId("chart")).toBeNull();
    rerender(
      <ChartFrame
        title="Visitors"
        status="empty"
        empty={{ title: "Listening for visitors", description: "They appear within seconds.", action: <Button>Check install</Button> }}
      >
        {chart}
      </ChartFrame>,
    );
    expect(screen.getByRole("heading", { name: "Listening for visitors" })).toBeInTheDocument();
    expect(screen.getByText("They appear within seconds.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Check install" })).toBeInTheDocument();
  });

  it("announces an error and offers a retry only when it can", async () => {
    const onRetry = vi.fn();
    const { rerender } = render(<ChartFrame title="Visitors" status="error" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    rerender(<ChartFrame title="Visitors" status="error" />);
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  it("shows the chart with a visible note when the data is partial", () => {
    render(
      <ChartFrame title="Visitors" status="partial">
        {chart}
      </ChartFrame>,
    );
    expect(screen.getByTestId("chart")).toBeInTheDocument();
    expect(screen.getByText("Some of this data is still arriving.")).toBeVisible();
  });

  it("offers the table behind a toggle that keyboard users can reach", async () => {
    const user = userEvent.setup();
    render(
      <ChartFrame title="Visitors" status="ready" table={<table><caption>Visitors</caption><tbody><tr><td>12</td></tr></tbody></table>}>
        {chart}
      </ChartFrame>,
    );
    const toggle = screen.getByRole("button", { name: "Show Visitors as a table" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(screen.queryByRole("table")).toBeNull();
    await user.tab();
    expect(toggle).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.queryByTestId("chart")).toBeNull();
    // A wide table scrolls inside its box, so the box takes focus for the keyboard.
    const box = screen.getByRole("region", { name: "Visitors, Table" });
    expect(box).toHaveAttribute("tabindex", "0");
    expect(box).toContainElement(screen.getByRole("table"));
  });

  it("has no toggle without a table, or when there is no chart to swap", () => {
    const { rerender } = render(<ChartFrame title="Visitors" status="ready">{chart}</ChartFrame>);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ChartFrame title="Visitors" status="empty" table={<table />}>{chart}</ChartFrame>);
    expect(screen.queryByRole("button", { name: /table/i })).toBeNull();
  });

  it("takes its words from the active language", () => {
    render(
      <I18nProvider locale="fr">
        <ChartFrame title="Visiteurs" status="empty" />
      </I18nProvider>,
    );
    expect(screen.getByText("Aucune donnée")).toBeInTheDocument();
  });

  it("keeps SVG paint as authored unless colours are forced, and then uses system colours", () => {
    expect(CSS).toMatch(/forced-color-adjust:\s*auto/);
    expect(CSS).toMatch(/@media \(forced-colors: active\)/);
    expect(CSS).toMatch(/CanvasText/);
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(CSS.trimStart().startsWith("@layer dc.components {")).toBe(true);
    expect(CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});
