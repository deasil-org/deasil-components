import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { Fragment } from "react";
import { I18nProvider } from "react-aria-components";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { LegalPage, withSections } from "./legal-page.tsx";

const CSS = readFileSync(join(import.meta.dirname, "legal-page.css"), "utf8");

/** The inside of the first `@media` block that starts with `query`. */
function media(query: string): string {
  const start = CSS.indexOf(`@media ${query}`);
  if (start < 0) return "";
  return CSS.slice(start, CSS.indexOf("\n  }\n", start));
}

const body = (
  <>
    <p>Introduction.</p>
    <h2 id="scope">Scope of this text</h2>
    <p>One.</p>
    <h2 id="changes">Changes</h2>
    <p>Two.</p>
  </>
);

const page = (props: Record<string, unknown> = {}) => (
  <LegalPage
    title="Terms of use"
    updated={new Date("2026-03-05T00:00:00Z")}
    otherDocuments={[
      { href: "/privacy", label: "Privacy notice" },
      { href: "/refunds", label: "Refunds" },
    ]}
    {...props}
  >
    {body}
  </LegalPage>
);

describe("withSections", () => {
  it("lists the h2s with their ids and titles, and leaves the rest alone", () => {
    const { body: out, sections } = withSections(body);
    expect(sections).toEqual([
      { id: "scope", title: "Scope of this text" },
      { id: "changes", title: "Changes" },
    ]);
    expect(Array.isArray(out) ? out.length : 0).toBe(5);
  });

  it("gives an h2 with no id one made from its words, without accents", () => {
    const { sections, body: out } = withSections([<h2 key="a">Où l’on s’arrête ?</h2>]);
    expect(sections).toEqual([{ id: "ou-lon-sarrete", title: "Où l’on s’arrête ?" }]);
    render(<>{out}</>);
    expect(screen.getByRole("heading", { level: 2 })).toHaveAttribute("id", "ou-lon-sarrete");
  });

  it("reads the text of a heading with markup in it", () => {
    const { sections } = withSections(
      <h2 id="x">
        The <em>fine</em> print
      </h2>,
    );
    expect(sections[0]!.title).toBe("The fine print");
  });

  it("ignores h3s and plain text, and looks inside fragments", () => {
    const { sections } = withSections(
      <Fragment>
        text
        <h3 id="no">Sub</h3>
        <h2 id="yes">Yes</h2>
      </Fragment>,
    );
    expect(sections).toEqual([{ id: "yes", title: "Yes" }]);
  });
});

describe("withSections ids", () => {
  it("falls back to section-N when the words make no id", () => {
    const { sections } = withSections([<h2 key="a">日本語</h2>, <h2 key="b">Plain</h2>, <h2 key="c">***</h2>]);
    expect(sections.map((x) => x.id)).toEqual(["section-1", "plain", "section-3"]);
  });

  it("de-duplicates ids made from the same words", () => {
    const { sections } = withSections([<h2 key="a">Changes</h2>, <h2 key="b">Changes</h2>, <h2 key="c">Changes</h2>]);
    expect(sections.map((x) => x.id)).toEqual(["changes", "changes-2", "changes-3"]);
  });

  it("finds only direct h2 children", () => {
    const { sections } = withSections(
      <div>
        <h2 id="inside">Inside</h2>
      </div>,
    );
    expect(sections).toEqual([]);
  });
});

describe("LegalPage dates", () => {
  const original = process.env.TZ;
  afterEach(() => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  });

  it.each(["Pacific/Auckland", "Asia/Tokyo", "America/Los_Angeles"])("shows the same calendar day in %s", (zone) => {
    process.env.TZ = zone;
    const { unmount } = render(page({ updated: new Date(Date.UTC(2026, 2, 5)) }));
    expect(screen.getByText("Updated March 5, 2026")).toBeInTheDocument();
    unmount();
    render(page({ updated: new Date("2026-03-05") }));
    expect(screen.getByText("Updated March 5, 2026")).toBeInTheDocument();
  });

  it("accepts a YYYY-MM-DD string", () => {
    process.env.TZ = "Pacific/Auckland";
    render(page({ updated: "2026-03-05" }));
    expect(screen.getByText("Updated March 5, 2026")).toBeInTheDocument();
  });
});

describe("LegalPage", () => {
  it("has one level-one heading, the date and the text", () => {
    render(page());
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Terms of use" })).toBeInTheDocument();
    expect(screen.getByText("Updated March 5, 2026")).toBeInTheDocument();
    expect(screen.getByText("Introduction.")).toBeInTheDocument();
  });

  it("writes the date in the active language, in UTC so every machine agrees", () => {
    render(<I18nProvider locale="de">{page()}</I18nProvider>);
    expect(screen.getByText("Aktualisiert am 5. März 2026")).toBeInTheDocument();
  });

  it("leaves out the date when there is none", () => {
    render(page({ updated: undefined }));
    expect(screen.queryByText(/Updated/)).toBeNull();
  });

  it("builds a labelled On this page navigation from the h2s", () => {
    render(page());
    const nav = screen.getByRole("navigation", { name: "On this page" });
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Scope of this text", "#scope"],
      ["Changes", "#changes"],
    ]);
  });

  it("lists other documents in a second labelled navigation", () => {
    render(page());
    const nav = screen.getByRole("navigation", { name: "Other documents" });
    expect(within(nav).getByRole("link", { name: "Privacy notice" })).toHaveAttribute("href", "/privacy");
  });

  it("draws neither navigation when there is nothing to list", () => {
    render(
      <LegalPage title="Notes">
        <p>Only text.</p>
      </LegalPage>,
    );
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("words the headings in each language", () => {
    render(<I18nProvider locale="fr">{page()}</I18nProvider>);
    expect(screen.getByRole("navigation", { name: "Sur cette page" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Autres documents" })).toBeInTheDocument();
  });

  it("carries no legal text of its own", () => {
    const { container } = render(
      <LegalPage title="T">
        <p>x</p>
      </LegalPage>,
    );
    expect(container.textContent).toBe("Tx");
  });

  it("renders on the server with the sections in the markup", () => {
    expect(renderToString(page())).toContain('href="#scope"');
  });

  it("passes axe", async () => {
    const { container } = render(page());
    await expectNoAxeViolations(container);
  });
});

describe("LegalPage styles", () => {
  it("keeps the reading width at the measure", () => {
    expect(CSS).toMatch(/max-inline-size:\s*var\(--dc-layout-measure\)/);
  });

  it("draws the lists' links with the library Link, which underlines at rest", () => {
    render(page());
    for (const link of screen.getAllByRole("link")) expect(link).toHaveClass("dc-link");
  });

  it("makes each link a full touch target under a coarse pointer", () => {
    const coarse = media("(pointer: coarse)");
    expect(coarse).toContain(".dc-legal-toc .dc-link");
    expect(coarse).toContain(".dc-legal-others .dc-link");
    expect(coarse).toContain("min-block-size: var(--dc-touch-target)");
  });

  it("puts On this page before the text on a phone, in CSS", () => {
    const narrow = media("(max-width: 959px)");
    expect(narrow).toMatch(/\.dc-legal-toc\s*\{[^}]*order:\s*-1/);
    expect(narrow).toContain("display: contents");
  });

  it("lets a long contents list scroll on its own beside the text", () => {
    expect(CSS).toMatch(/\.dc-legal-aside\s*\{[^}]*max-block-size:[^}]*overflow-y:\s*auto/);
  });

  it("stacks the side lists below the text until 960px, in CSS", () => {
    expect(media("(max-width: 959px)")).toContain("grid-template-columns: minmax(0, 1fr)");
    expect(CSS).not.toContain("max-width: 600px");
  });
});
