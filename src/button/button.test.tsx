import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Search } from "lucide-react";
import { I18nProvider } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import { expectNoAxeViolations } from "../../test/axe.ts";
import { contrastRatio } from "../colour.ts";
import { Icon } from "../icons/index.ts";
import { theme as analyticstrend } from "../../themes/analyticstrend.ts";
import { theme as joy } from "../../themes/joy.ts";
import { theme as tailwind } from "../../themes/tailwind.ts";
import type { ColourToken } from "../tokens.ts";
import { Button, LinkButton, type ButtonSize, type ButtonTone, type ButtonVariant } from "./button.tsx";
import { Link } from "./link.tsx";
import { SegmentedLinks } from "./segmented-links.tsx";
import { ToggleButton, ToggleButtonGroup } from "./toggle-button.tsx";

const VARIANTS: ButtonVariant[] = ["solid", "soft", "outlined", "plain"];
const TONES: ButtonTone[] = ["accent", "neutral", "danger", "success", "warning"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];
const PAIRS = VARIANTS.flatMap((variant) => TONES.map((tone) => [variant, tone] as const));

const css = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
const BUTTON_CSS = css("button.css");

/** The declarations of the rule whose selector is exactly `selector`. */
function declarations(source: string, selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const body = source.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))?.[1];
  if (body === undefined) throw new Error(`no rule for ${selector}`);
  return Object.fromEntries(
    body
      .split(";")
      .map((line) => line.split(/:(.*)/s).map((part) => part.trim()))
      .filter(([name]) => name),
  );
}

describe("Button", () => {
  it("defaults to a solid accent button at md", () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("data-variant", "solid");
    expect(button).toHaveAttribute("data-tone", "accent");
    expect(button).toHaveAttribute("data-size", "md");
    expect(button).toHaveClass("dc-button");
  });

  it.each(VARIANTS.slice(1))("defaults the tone to neutral for %s", (variant) => {
    render(<Button variant={variant}>Save</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("data-tone", "neutral");
  });

  it.each(PAIRS)("renders variant %s tone %s", (variant, tone) => {
    render(
      <Button variant={variant} tone={tone}>
        Go
      </Button>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-variant", variant);
    expect(button).toHaveAttribute("data-tone", tone);
  });

  it.each(SIZES)("renders size %s", (size) => {
    render(<Button size={size}>Go</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("data-size", size);
  });

  it("presses with the mouse, Enter and Space", async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(<Button onPress={onPress}>Go</Button>);
    await user.click(screen.getByRole("button"));
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onPress).toHaveBeenCalledTimes(3);
  });

  it("does not press while disabled", async () => {
    const onPress = vi.fn();
    render(
      <Button isDisabled onPress={onPress}>
        Go
      </Button>,
    );
    await userEvent.setup().click(screen.getByRole("button"));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveAttribute("data-disabled");
  });

  describe("pending", () => {
    it("shows a spinner, keeps the label and blocks presses", async () => {
      const onPress = vi.fn();
      render(
        <Button isPending onPress={onPress}>
          Save
        </Button>,
      );
      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("data-pending");
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toHaveTextContent("Save");
      expect(screen.getByRole("progressbar", { name: "Loading" })).toBeInTheDocument();
      await userEvent.setup().click(button);
      expect(onPress).not.toHaveBeenCalled();
    });

    it("shows no spinner when not pending", () => {
      render(<Button>Save</Button>);
      expect(screen.queryByRole("progressbar")).toBeNull();
    });

    it("takes the spinner's words from the locale", () => {
      render(
        <I18nProvider locale="fr-CA">
          <Button isPending>Enregistrer</Button>
        </I18nProvider>,
      );
      expect(screen.getByRole("progressbar", { name: "Chargement" })).toBeInTheDocument();
    });

    it("lets a prop replace the spinner's words", () => {
      render(
        <Button isPending loadingLabel="Saving">
          Save
        </Button>,
      );
      expect(screen.getByRole("progressbar", { name: "Saving" })).toBeInTheDocument();
    });
  });

  it("takes icon children", () => {
    render(
      <Button>
        <Icon icon={Search} size="sm" />
        Search
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
  });

  it("passes className through", () => {
    render(<Button className="mine">Go</Button>);
    expect(screen.getByRole("button")).toHaveClass("dc-button", "mine");
  });
});

describe("LinkButton", () => {
  it("is a link drawn as a button, with the same data attributes", () => {
    render(
      <LinkButton href="/pricing" variant="soft" tone="success" size="lg">
        Pricing
      </LinkButton>,
    );
    const link = screen.getByRole("link", { name: "Pricing" });
    expect(link).toHaveAttribute("href", "/pricing");
    expect(link).toHaveClass("dc-button");
    expect(link).toHaveAttribute("data-variant", "soft");
    expect(link).toHaveAttribute("data-tone", "success");
    expect(link).toHaveAttribute("data-size", "lg");
  });

  it("defaults like Button", () => {
    render(<LinkButton href="/x">Go</LinkButton>);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("data-variant", "solid");
    expect(link).toHaveAttribute("data-tone", "accent");
  });

  it("follows the link with Enter", async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <LinkButton href="#go" onPress={onPress}>
        Go
      </LinkButton>,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("blocks presses while pending and says so", async () => {
    const onPress = vi.fn();
    render(
      <LinkButton href="#go" isPending onPress={onPress}>
        Go
      </LinkButton>,
    );
    expect(screen.getByRole("progressbar", { name: "Loading" })).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("link"));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("variant and tone pairs", () => {
  // The pairs the theme tests assert contrast for.
  const background = (variant: ButtonVariant, tone: ButtonTone) =>
    variant === "solid"
      ? `var(--dc-color-${tone})`
      : variant === "soft"
        ? `var(--dc-color-${tone}-soft)`
        : variant === "outlined"
          ? "var(--dc-color-surface)"
          : "transparent";
  const text = (variant: ButtonVariant, tone: ButtonTone) =>
    variant === "solid"
      ? `var(--dc-color-on-${tone})`
      : variant === "soft"
        ? `var(--dc-color-on-${tone}-soft)`
        : tone === "neutral"
          ? "var(--dc-color-text)"
          : `var(--dc-color-${tone})`;

  it.each(PAIRS)("%s %s uses the asserted token pair at rest", (variant, tone) => {
    const rule = declarations(BUTTON_CSS, `.dc-button[data-variant="${variant}"][data-tone="${tone}"]`);
    expect(rule["color"]).toBe(text(variant, tone));
    expect(rule["background"]).toBe(background(variant, tone));
  });

  it.each(PAIRS)("%s %s keeps an asserted pair when hovered", (variant, tone) => {
    const rule = declarations(
      BUTTON_CSS,
      `.dc-button[data-variant="${variant}"][data-tone="${tone}"]:is([data-hovered], [data-pressed])`,
    );
    if (variant === "solid") {
      expect(rule["background"]).toBe(`var(--dc-color-${tone}-hover)`);
      expect(rule["color"]).toBe(`var(--dc-color-on-${tone})`);
    } else {
      expect(rule["background"]).toBe(`var(--dc-color-${tone}-soft)`);
      expect(rule["color"]).toBe(`var(--dc-color-on-${tone}-soft)`);
    }
  });

  it("sizes from the control-height tokens, so a coarse pointer grows them", () => {
    for (const size of SIZES) {
      const rule = declarations(BUTTON_CSS, `.dc-button[data-size="${size}"]`);
      expect(rule["min-block-size"]).toBe(`var(--dc-control-height-${size})`);
    }
  });

  it("writes no literal colour and sits in the components layer", () => {
    expect(BUTTON_CSS.includes("\n@layer dc.components {")).toBe(true);
    expect(BUTTON_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
  });

  // "anywhere" also lowers a button's narrowest width to one letter, so a
  // table sizing its columns squeezed "Revoke" into "Revo ke". "break-word"
  // breaks a word only when it cannot fit at all.
  it("breaks a label inside a word only when the word cannot fit", () => {
    expect(declarations(BUTTON_CSS, ".dc-button")["overflow-wrap"]).toBe("break-word");
  });
});

describe("Link", () => {
  it("is an inline link, accent by default", () => {
    render(<Link href="/docs">Docs</Link>);
    const link = screen.getByRole("link", { name: "Docs" });
    expect(link).toHaveClass("dc-link");
    expect(link).toHaveAttribute("data-tone", "accent");
  });

  it.each(["accent", "neutral"] as const)("renders tone %s", (tone) => {
    render(
      <Link href="/docs" tone={tone}>
        Docs
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("data-tone", tone);
  });

  it("falls back to accent for a tone it does not draw", () => {
    render(
      <Link href="/docs" tone={"danger" as never}>
        Docs
      </Link>,
    );
    expect(screen.getByRole("link")).toHaveAttribute("data-tone", "accent");
  });

  it("reads the accent and text tokens, which pass contrast on the surface", () => {
    const source = css("link.css");
    expect(declarations(source, '.dc-link[data-tone="accent"]')["color"]).toBe("var(--dc-color-accent)");
    expect(declarations(source, '.dc-link[data-tone="neutral"]')["color"]).toBe("var(--dc-color-text)");
  });

  it("follows with Enter", async () => {
    const onPress = vi.fn();
    const user = userEvent.setup();
    render(
      <Link href="#x" onPress={onPress}>
        Docs
      </Link>,
    );
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onPress).toHaveBeenCalled();
  });
});

describe("ToggleButton", () => {
  it("toggles by pointer and keyboard", async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<ToggleButton onChange={onChange}>Bold</ToggleButton>);
    const button = screen.getByRole("button", { name: "Bold" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await user.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(button).toHaveAttribute("data-selected");
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("defaults to outlined neutral at md and takes every variant, tone and size", () => {
    const { rerender } = render(<ToggleButton>Bold</ToggleButton>);
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("data-variant", "outlined");
    expect(button).toHaveAttribute("data-tone", "neutral");
    expect(button).toHaveAttribute("data-size", "md");
    for (const [variant, tone] of PAIRS) {
      rerender(
        <ToggleButton variant={variant} tone={tone} size="sm">
          Bold
        </ToggleButton>,
      );
      expect(button).toHaveAttribute("data-variant", variant);
      expect(button).toHaveAttribute("data-tone", tone);
      expect(button).toHaveAttribute("data-size", "sm");
    }
  });

  describe("chosen state", () => {
    const TOGGLE_CSS = css("toggle-button.css");
    const THEMES = [analyticstrend, joy, tailwind];
    const token = (value: string): ColourToken | "transparent" => {
      const name = value.match(/^var(--dc-color-([a-z-]+))$/)?.[1];
      return name ? (name as ColourToken) : "transparent";
    };

    it.each(PAIRS)("%s %s looks different chosen, in the tone's solid pair", (variant, tone) => {
      const chosen = declarations(TOGGLE_CSS, `.dc-toggle-button[data-tone="${tone}"][data-selected]`);
      const rest = declarations(BUTTON_CSS, `.dc-button[data-variant="${variant}"][data-tone="${tone}"]`);
      expect(chosen["background"]).toBe(`var(--dc-color-${tone})`);
      expect(chosen["color"]).toBe(`var(--dc-color-on-${tone})`);
      expect(JSON.stringify([chosen["background"], chosen["color"], chosen["box-shadow"]])).not.toBe(
        JSON.stringify([rest["background"], rest["color"], rest["box-shadow"]]),
      );
    });

    it.each(PAIRS)(
      "%s %s differs from unchosen by 3:1, or carries a cue other than colour",
      (variant, tone) => {
        const chosen = declarations(TOGGLE_CSS, `.dc-toggle-button[data-tone="${tone}"][data-selected]`);
        const rest = declarations(BUTTON_CSS, `.dc-button[data-variant="${variant}"][data-tone="${tone}"]`);
        if (/inset/.test(chosen["box-shadow"] ?? "")) return;
        for (const theme of THEMES) {
          for (const mode of ["light", "dark"] as const) {
            const colours = theme[mode];
            const pick = (value: string) => {
              const name = token(value);
              return colours[name === "transparent" ? "surface" : name];
            };
            expect(
              contrastRatio(pick(chosen["background"]!), pick(rest["background"]!)),
              `${theme.name} ${mode}`,
            ).toBeGreaterThanOrEqual(3);
          }
        }
      },
    );

    it("gives the chosen option of a group and of SegmentedLinks the same treatment", () => {
      const group = declarations(
        TOGGLE_CSS,
        ".dc-toggle-button[data-grouped][data-selected]",
      );
      const links = declarations(css("segmented-links.css"), '.dc-segmented-item[aria-current="page"]');
      for (const rule of [group, links]) {
        expect(rule["background"]).toBe("var(--dc-color-accent)");
        expect(rule["color"]).toBe("var(--dc-color-on-accent)");
        expect(rule["box-shadow"]).toMatch(/inset/);
      }
    });
  });
});

describe("ToggleButtonGroup", () => {
  function Group({ onSelectionChange }: { onSelectionChange?: (keys: Set<string | number>) => void }) {
    return (
      <ToggleButtonGroup
        aria-label="Billing"
        defaultSelectedKeys={["monthly"]}
        onSelectionChange={onSelectionChange}
      >
        <ToggleButton id="monthly">Monthly</ToggleButton>
        <ToggleButton id="yearly">Yearly</ToggleButton>
        <ToggleButton id="lifetime">Lifetime</ToggleButton>
      </ToggleButtonGroup>
    );
  }

  it("is a radio group of single choice, with the chosen one checked", () => {
    render(<Group />);
    expect(screen.getByRole("radiogroup", { name: "Billing" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Monthly" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Yearly" })).not.toBeChecked();
  });

  it("chooses with the pointer", async () => {
    const onSelectionChange = vi.fn();
    render(<Group onSelectionChange={onSelectionChange} />);
    await userEvent.setup().click(screen.getByRole("radio", { name: "Yearly" }));
    expect(screen.getByRole("radio", { name: "Yearly" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Monthly" })).not.toBeChecked();
    expect([...onSelectionChange.mock.calls[0]![0]]).toEqual(["yearly"]);
  });

  it("moves with the arrow keys and keeps one chosen when the chosen one is pressed again", async () => {
    const user = userEvent.setup();
    render(<Group />);
    await user.tab();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Yearly" })).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("radio", { name: "Yearly" })).toBeChecked();
    await user.keyboard(" ");
    expect(screen.getByRole("radio", { name: "Yearly" })).toBeChecked();
  });

  it("takes size for the group", () => {
    render(
      <ToggleButtonGroup aria-label="Size" size="sm" defaultSelectedKeys={["a"]}>
        <ToggleButton id="a">A</ToggleButton>
        <ToggleButton id="b">B</ToggleButton>
      </ToggleButtonGroup>,
    );
    expect(screen.getByRole("radiogroup")).toHaveAttribute("data-size", "sm");
    expect(screen.getByRole("radiogroup")).toHaveClass("dc-toggle-group");
  });
});

describe("SegmentedLinks", () => {
  const items = [
    { href: "/7d", label: "7 days", current: false },
    { href: "/30d", label: "30 days", current: true },
    { href: "/90d", label: "90 days", current: false },
  ];

  it("is a navigation of links with the current one marked as the page", () => {
    render(<SegmentedLinks aria-label="Range" items={items} />);
    expect(screen.getByRole("navigation", { name: "Range" })).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "30 days" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "7 days" })).not.toHaveAttribute("aria-current");
  });

  it("tabs through the links", async () => {
    const user = userEvent.setup();
    render(<SegmentedLinks aria-label="Range" items={items} />);
    await user.tab();
    expect(screen.getByRole("link", { name: "7 days" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "30 days" })).toHaveFocus();
  });

});

describe("accessibility", () => {
  it("passes axe", async () => {
    const { container } = render(
      <main>
        <Button>Save</Button>
        <Button isPending>Saving</Button>
        <Button isDisabled variant="outlined">
          Off
        </Button>
        {PAIRS.map(([variant, tone]) => (
          <Button key={`${variant}-${tone}`} variant={variant} tone={tone}>
            {variant} {tone}
          </Button>
        ))}
        <LinkButton href="/x" variant="soft">
          Link button
        </LinkButton>
        <p>
          Text with <Link href="/y">a link</Link>.
        </p>
        <ToggleButton>Bold</ToggleButton>
        <ToggleButtonGroup aria-label="Billing" defaultSelectedKeys={["a"]}>
          <ToggleButton id="a">A</ToggleButton>
          <ToggleButton id="b">B</ToggleButton>
        </ToggleButtonGroup>
        <SegmentedLinks
          aria-label="Range"
          items={[
            { href: "/a", label: "A", current: true },
            { href: "/b", label: "B", current: false },
          ]}
        />
      </main>,
    );
    await expectNoAxeViolations(container);
  });
});

describe("refs", () => {
  it("reaches the element of a Button, a LinkButton and a ToggleButton", () => {
    const button = createRef<HTMLButtonElement>();
    const link = createRef<HTMLAnchorElement>();
    const toggle = createRef<HTMLButtonElement>();
    render(
      <>
        <Button ref={button}>Save</Button>
        <LinkButton ref={link} href="/docs">
          Docs
        </LinkButton>
        <ToggleButton ref={toggle}>Bold</ToggleButton>
      </>,
    );
    expect(button.current).toBe(screen.getByRole("button", { name: "Save" }));
    expect(link.current).toBe(screen.getByRole("link", { name: "Docs" }));
    expect(toggle.current).toBe(screen.getByRole("button", { name: "Bold" }));
  });
});
