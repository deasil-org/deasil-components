import type { Meta, StoryObj } from "@storybook/react";
import { type CSSProperties, useId } from "react";
import { Bell, Check, ChevronDown, Search, Settings, Trash2 } from "lucide-react";
import { contrastRatio } from "./colour.ts";
import { Icon } from "./icons/icon.tsx";
import { COLOUR_TOKENS, cssName, OTHER_TOKENS, type Theme } from "./tokens.ts";
import { theme as analyticstrend } from "../themes/analyticstrend.ts";
import { theme as joy } from "../themes/joy.ts";
import { theme as tailwind } from "../themes/tailwind.ts";

// The foundations page: every token a theme sets, drawn from the active
// theme. Names come from the token catalogue, so a new token appears here
// without editing this file.

const THEMES: Record<string, Theme> = { analyticstrend, joy, tailwind };

// `backdrop` is a translucent rgb(), which has no single contrast ratio.
const hasHex = (value: string | undefined): value is string => /^#[0-9a-f]{6}$/i.test(value ?? "");

function ratio(theme: Theme, mode: "light" | "dark", token: (typeof COLOUR_TOKENS)[number]): string {
  const colour = theme[mode][token];
  const surface = theme[mode].surface;
  if (!hasHex(colour) || !hasHex(surface)) return "n/a";
  return `${contrastRatio(colour, surface).toFixed(2)}:1`;
}

const withPrefix = (names: readonly string[], prefix: string) =>
  names.filter((name) => name.startsWith(prefix) && !name.endsWith("-line-height"));

function Colours({ theme }: { theme: Theme }) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>Colour</h2>
      <p>Contrast is measured against the surface of the same mode.</p>
      <ul className="sb-grid">
        {COLOUR_TOKENS.map((token) => (
          <li key={token} className="sb-swatch">
            <div
              className="sb-swatch-chip"
              style={{ background: `var(${cssName(token)})` }}
              aria-hidden="true"
            />
            <code>{cssName(token)}</code>
            <span>
              Light {ratio(theme, "light", token)}, dark {ratio(theme, "dark", token)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function TypeScale() {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>Type scale</h2>
      {withPrefix(OTHER_TOKENS, "text-").map((token) => (
        <p
          key={token}
          style={{
            margin: 0,
            fontSize: `var(${cssName(token)})`,
            lineHeight: `var(${cssName(`${token}-line-height`)})`,
          }}
        >
          <code>{cssName(token)}</code> The quick brown fox
        </p>
      ))}
    </section>
  );
}

function Spacing() {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>Spacing</h2>
      {withPrefix(OTHER_TOKENS, "space-").map((token) => (
        <div key={token} className="sb-row">
          <code>{cssName(token)}</code>
          <div className="sb-bar" style={{ width: `var(${cssName(token)})` }} />
        </div>
      ))}
    </section>
  );
}

function Samples({ title, tokens, property }: {
  title: string;
  tokens: string[];
  property: "borderRadius" | "boxShadow";
}) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul className="sb-grid">
        {tokens.map((token) => (
          <li key={token} className="sb-swatch">
            <div
              className="sb-sample"
              style={{ [property]: `var(${cssName(token)})` } as CSSProperties}
              aria-hidden="true"
            />
            <code>{cssName(token)}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Foundations({ theme }: { theme: Theme }) {
  return (
    <div className="sb-stack">
      <Colours theme={theme} />
      <TypeScale />
      <Spacing />
      <Samples title="Radii" tokens={withPrefix(OTHER_TOKENS, "radius-")} property="borderRadius" />
      <Samples title="Shadows" tokens={withPrefix(OTHER_TOKENS, "shadow-")} property="boxShadow" />
    </div>
  );
}

const meta = {
  title: "Foundations",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Tokens: Story = {
  render: (_args, context) => (
    <Foundations theme={THEMES[context.globals.theme as string] ?? analyticstrend} />
  ),
};

// Icons come from lucide-react; Icon sets the size, stroke and colour.
const SAMPLE_ICONS = [
  ["Search", Search],
  ["Bell", Bell],
  ["Check", Check],
  ["Settings", Settings],
  ["Trash2", Trash2],
  ["ChevronDown", ChevronDown],
] as const;

function IconsPage() {
  const id = useId();
  return (
    <section className="sb-stack" aria-labelledby={id}>
      <h2 id={id}>Icons</h2>
      <p>Products import icons from lucide-react and draw them with Icon.</p>
      <ul className="sb-grid">
        {SAMPLE_ICONS.map(([name, glyph]) => (
          <li key={name} className="sb-swatch">
            <span style={{ display: "flex", gap: "var(--dc-space-3)", alignItems: "center" }}>
              <Icon icon={glyph} size="sm" />
              <Icon icon={glyph} size="md" />
              <Icon icon={glyph} size="lg" />
            </span>
            <code>{name}</code>
          </li>
        ))}
      </ul>
    </section>
  );
}

export const Icons: Story = {
  render: () => <IconsPage />,
};
