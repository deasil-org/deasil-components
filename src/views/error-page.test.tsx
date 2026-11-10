import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { ErrorPage } from "./error-page.tsx";

const CSS = readFileSync(join(import.meta.dirname, "error-page.css"), "utf8");

const page = (props: Record<string, unknown> = {}) => (
  <ErrorPage
    status={404}
    title="Page not found"
    message="The address may have changed, or the page may have been removed."
    action={<a href="/">Back to the start</a>}
    {...props}
  />
);

describe("ErrorPage", () => {
  it("shows the status, one level-one heading, the message and the action", () => {
    render(page());
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByText(/may have changed/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to the start" })).toHaveAttribute("href", "/");
  });

  it("leaves out the action when there is none", () => {
    render(page({ action: undefined }));
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("is not a landmark of its own, so it sits inside the page it is given", () => {
    const { container } = render(<main>{page()}</main>);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(container.querySelector("header, footer, nav, aside, section, main main")).toBeNull();
  });

  it("shows the caller's words as given, in any language", () => {
    render(<I18nProvider locale="de">{page({ title: "Seite nicht gefunden" })}</I18nProvider>);
    expect(screen.getByRole("heading", { level: 1, name: "Seite nicht gefunden" })).toBeInTheDocument();
  });

  it("renders on the server", () => {
    expect(renderToString(page())).toContain("404");
  });

  it("passes axe", async () => {
    const { container } = render(<main>{page()}</main>);
    await expectNoAxeViolations(container);
  });

  it("breaks long words so 320px never scrolls sideways", () => {
    expect(CSS).toMatch(/\.dc-error-title\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(CSS).toMatch(/\.dc-error-message\s*\{[^}]*overflow-wrap:\s*anywhere/);
    expect(CSS).toMatch(/\.dc-error-page\s*\{[^}]*min-inline-size:\s*0/);
  });

  it("steps the title down on a phone with a selector that outranks the heading's size rule", () => {
    const start = CSS.indexOf("@media (max-width: 600px)");
    const narrow = CSS.slice(start);
    expect(narrow).toMatch(/\.dc-error-title\.dc-heading\s*\{[^}]*font-size:\s*var\(--dc-text-2xl\)/);
    render(page());
    expect(screen.getByRole("heading", { level: 1 })).toHaveClass("dc-heading", "dc-error-title");
  });
});
