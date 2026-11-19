import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { I18nProvider } from "react-aria-components";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { AuthLayout } from "./auth-layout.tsx";

const CSS = readFileSync(join(import.meta.dirname, "auth-layout.css"), "utf8");

/** The inside of the first `@media` block that starts with `query`. */
function media(query: string): string {
  const start = CSS.indexOf(`@media ${query}`);
  if (start < 0) return "";
  return CSS.slice(start, CSS.indexOf("\n  }\n", start));
}

const layout = (props: Record<string, unknown> = {}) => (
  <AuthLayout
    logo={<a href="/">Acme</a>}
    title="Sign in"
    description="Use your account details."
    aside={<p>Side note</p>}
    footer={<p>Footer note</p>}
    {...props}
  >
    <form aria-label="Sign in form">
      <button type="submit">Go</button>
    </form>
  </AuthLayout>
);

describe("AuthLayout", () => {
  it("has one main landmark holding the title, description and form", () => {
    render(layout());
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(mains[0]).toContainElement(screen.getByRole("heading", { level: 1, name: "Sign in" }));
    expect(mains[0]).toContainElement(screen.getByText("Use your account details."));
    expect(mains[0]).toContainElement(screen.getByRole("form", { name: "Sign in form" }));
  });

  it("puts the logo in the banner and the footer in contentinfo", () => {
    render(layout());
    expect(screen.getByRole("banner")).toContainElement(screen.getByRole("link", { name: "Acme" }));
    expect(screen.getByRole("contentinfo")).toHaveTextContent("Footer note");
  });

  it("draws the aside after the form, outside main, and omits it without the prop", () => {
    const { rerender } = render(layout());
    const aside = screen.getByRole("complementary");
    expect(aside).toHaveTextContent("Side note");
    expect(screen.getByRole("main").contains(aside)).toBe(false);
    expect(screen.getByRole("main").compareDocumentPosition(aside) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    rerender(layout({ aside: undefined, footer: undefined, description: undefined }));
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
  });

  it("puts a skip link first that moves focus to main", async () => {
    const user = userEvent.setup();
    render(layout());
    await user.tab();
    const skip = screen.getByRole("link", { name: "Skip to content" });
    expect(skip).toHaveFocus();
    const main = screen.getByRole("main");
    expect(skip.getAttribute("href")).toBe(`#${main.id}`);
    await user.keyboard("{Enter}");
    expect(main).toHaveFocus();
  });

  it("words the skip link in another language", () => {
    render(<I18nProvider locale="de">{layout()}</I18nProvider>);
    expect(screen.getByRole("link", { name: "Zum Inhalt springen" })).toBeInTheDocument();
  });

  it("renders on the server with its main, so a phone is right before any script", () => {
    expect(renderToString(layout())).toContain("<main");
  });

  it("passes axe", async () => {
    const { container } = render(layout());
    await expectNoAxeViolations(container);
  });
});

describe("AuthLayout styles", () => {
  // The body grows to fill the window. Stacked, its two rows would share the
  // height left over, which opens a gap under the form.
  it("keeps the form and its aside at the top of a window taller than both", () => {
    expect(CSS).toMatch(/\.dc-auth-body\s*\{[^}]*align-content:\s*start/);
  });

  it("puts the aside beside the form only from 960px, in CSS", () => {
    expect(CSS).toContain("grid-template-columns: minmax(0, 1fr);");
    expect(media("(min-width: 960px)")).toContain("grid-template-columns: minmax(0, 1fr) minmax(0, 1fr)");
    expect(media("(max-width: 600px)")).not.toContain("grid-template-columns");
  });

  it("makes the skip link, the logo and the footer's links full touch targets under a coarse pointer", () => {
    const coarse = media("(pointer: coarse)");
    expect(coarse).toContain(".dc-auth-skip {");
    expect(coarse).toContain(".dc-auth-footer a");
    expect(coarse).toContain("min-block-size: var(--dc-touch-target)");
  });

  it("draws the panels with a border when colours are forced", () => {
    const forced = media("(forced-colors: active)");
    expect(forced).toMatch(/\.dc-auth-card[\s\S]*border:\s*var\(--dc-border-width\) solid CanvasText/);
    expect(forced).toMatch(/\.dc-auth-aside[\s\S]*border:\s*var\(--dc-border-width\) solid CanvasText/);
  });

  it("breaks long words in the footer too, so 320px never scrolls sideways", () => {
    expect(CSS).toMatch(/\.dc-auth-footer\s*\{[^}]*overflow-wrap:\s*anywhere/);
  });
});
