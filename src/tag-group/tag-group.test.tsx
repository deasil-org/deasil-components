import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { Tag, TagGroup } from "./tag-group.tsx";

const TAG_CSS = readFileSync(join(import.meta.dirname, "tag-group.css"), "utf8");

function Filters({
  onRemove,
  selectionMode,
}: {
  onRemove?: (keys: Set<string | number>) => void;
  selectionMode?: "single" | "multiple";
}) {
  return (
    <TagGroup label="Filters" onRemove={onRemove} selectionMode={selectionMode}>
      <Tag id="country">Country · France</Tag>
      <Tag id="page">Page · /pricing</Tag>
      <Tag id="source">Source · Search</Tag>
    </TagGroup>
  );
}

function Removable({ ids: initial = ["country", "page", "source"] }: { ids?: string[] }) {
  const [ids, setIds] = useState(initial);
  return (
    <TagGroup label="Filters" onRemove={(keys) => setIds((all) => all.filter((id) => !keys.has(id)))}>
      {ids.map((id) => (
        <Tag key={id} id={id}>
          {id}
        </Tag>
      ))}
    </TagGroup>
  );
}

describe("TagGroup", () => {
  it("is a named group of tags and passes axe", async () => {
    const { container } = render(<Filters />);
    expect(screen.getByRole("grid", { name: "Filters" })).toHaveClass("dc-tag-list");
    expect(screen.getAllByRole("row")).toHaveLength(3);
    await expectNoAxeViolations(container);
  });

  it("has no remove buttons without onRemove", () => {
    render(<Filters />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("names each remove button with removeFilter and the tag's text", async () => {
    const { container } = render(<Filters onRemove={() => {}} />);
    expect(screen.getByRole("button", { name: "Remove filter Country · France" })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it("says it in the active language", () => {
    render(
      <I18nProvider locale="de-DE">
        <Filters onRemove={() => {}} />
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name: "Filter Country · France entfernen" })).toBeInTheDocument();
  });

  it("removes with the pointer", async () => {
    const onRemove = vi.fn();
    render(<Filters onRemove={onRemove} />);
    await userEvent.setup().click(screen.getByRole("button", { name: /Page · \/pricing/ }));
    expect([...onRemove.mock.calls[0]![0]]).toEqual(["page"]);
  });

  it.each(["{Backspace}", "{Delete}"])(
    "removes a focused tag with %s and moves focus to a neighbour",
    async (key) => {
      const user = userEvent.setup();
      render(<Removable />);
      await user.tab();
      await user.keyboard("{ArrowRight}");
      expect(screen.getByRole("row", { name: "page" })).toHaveFocus();
      await user.keyboard(key);
      expect(screen.queryByRole("row", { name: "page" })).toBeNull();
      const rows = screen.getAllByRole("row");
      expect(rows).toHaveLength(2);
      expect(rows).toContain(document.activeElement);
    },
  );

  it("keeps focus inside the group when the last tag goes", async () => {
    const user = userEvent.setup();
    render(<Removable ids={["only"]} />);
    await user.tab();
    await user.keyboard("{Delete}");
    expect(screen.queryAllByRole("row")).toHaveLength(0);
    expect(screen.getByRole("group", { name: "Filters" })).toHaveFocus();
  });

  it("shows a chosen tag with a check glyph as well as colour", async () => {
    const user = userEvent.setup();
    render(<Filters selectionMode="multiple" />);
    const tag = screen.getByRole("row", { name: "Page · /pricing" });
    expect(tag.querySelector(".dc-tag-check")).toBeNull();
    await user.click(tag);
    expect(tag).toHaveAttribute("aria-selected", "true");
    expect(tag.querySelector(".dc-tag-check")).toHaveAttribute("aria-hidden", "true");
  });

  it("reaches the touch target under a coarse pointer, for the tag and its remove button", () => {
    const coarse = TAG_CSS.slice(TAG_CSS.indexOf("@media (pointer: coarse)"));
    expect(coarse).toMatch(/\.dc-tag\s*\{[^}]*--dc-touch-target/s);
    expect(coarse).toMatch(/\.dc-tag-remove[^{]*\{[^}]*--dc-touch-target/s);
  });

  it("reads the soft accent pair and the chosen solid pair", () => {
    expect(TAG_CSS).toMatch(/background:\s*var\(--dc-color-accent-soft\)/);
    expect(TAG_CSS).toMatch(/color:\s*var\(--dc-color-on-accent-soft\)/);
    expect(TAG_CSS).toMatch(/\[data-selected\]\s*\{[^}]*background:\s*var\(--dc-color-accent\)/s);
    expect(TAG_CSS).toMatch(/\[data-selected\]\s*\{[^}]*color:\s*var\(--dc-color-on-accent\)/s);
  });

  it("uses system colours for the chosen tag and the focus ring in forced colours", () => {
    const forced = TAG_CSS.slice(TAG_CSS.indexOf("@media (forced-colors: active)"));
    expect(forced).toMatch(/Highlight/);
    expect(forced).toMatch(/HighlightText/);
    expect(forced).toMatch(/CanvasText/);
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(TAG_CSS.trimStart().startsWith("@layer dc.components {")).toBe(true);
    expect(TAG_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });
});

describe("TagGroup remove button names", () => {
  it("reads the text out of mixed children", () => {
    render(
      <TagGroup label="Filters" onRemove={() => {}}>
        <Tag id="a">Country · {"Ada"}</Tag>
      </TagGroup>,
    );
    expect(screen.getByRole("button", { name: "Remove filter Country · Ada" })).toBeInTheDocument();
  });

  it("reads numeric children", () => {
    render(
      <TagGroup label="Filters" onRemove={() => {}}>
        <Tag id="a">{42}</Tag>
      </TagGroup>,
    );
    expect(screen.getByRole("button", { name: "Remove filter 42" })).toBeInTheDocument();
  });

  it("lets an explicit textValue win", () => {
    render(
      <TagGroup label="Filters" onRemove={() => {}}>
        <Tag id="a" textValue="Country">
          <b>France</b>
        </Tag>
      </TagGroup>,
    );
    expect(screen.getByRole("button", { name: "Remove filter Country" })).toBeInTheDocument();
  });

  it.each([
    ["fr-FR", "Retirer le filtre Pays"],
    ["es-ES", "Quitar el filtro Pays"],
    ["pt-BR", "Remover o filtro Pays"],
  ])("says it in %s", (locale, name) => {
    render(
      <I18nProvider locale={locale}>
        <TagGroup label="Filters" onRemove={() => {}}>
          <Tag id="a">Pays</Tag>
        </TagGroup>
      </I18nProvider>,
    );
    expect(screen.getByRole("button", { name })).toBeInTheDocument();
  });
});
