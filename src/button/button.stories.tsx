import type { Meta, StoryObj } from "@storybook/react";
import { Search } from "lucide-react";
import { useId, useState } from "react";
import { Icon } from "../icons/index.ts";
import { Heading } from "../typography/index.ts";
import { Button, LinkButton, type ButtonSize, type ButtonTone, type ButtonVariant } from "./button.tsx";
import { Link } from "./link.tsx";
import { SegmentedLinks } from "./segmented-links.tsx";
import { ToggleButton, ToggleButtonGroup } from "./toggle-button.tsx";

const VARIANTS: ButtonVariant[] = ["solid", "soft", "outlined", "plain"];
const TONES: ButtonTone[] = ["accent", "neutral", "danger", "success", "warning"];
const SIZES: ButtonSize[] = ["sm", "md", "lg"];

const meta = {
  title: "Button",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const row = { display: "flex", flexWrap: "wrap", gap: "var(--dc-space-3)", alignItems: "center" } as const;

export const VariantsAndTones: Story = {
  render: () => (
    <div className="sb-stack">
      {VARIANTS.map((variant) => (
        <div key={variant} style={row}>
          {TONES.map((tone) => (
            <Button key={tone} variant={variant} tone={tone}>
              {variant} {tone}
            </Button>
          ))}
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={row}>
      {SIZES.map((size) => (
        <Button key={size} size={size}>
          Size {size}
        </Button>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="sb-stack">
      {VARIANTS.map((variant) => (
        <div key={variant} style={row}>
          <Button variant={variant}>Rest</Button>
          <Button variant={variant} isPending>
            Pending
          </Button>
          <Button variant={variant} isDisabled>
            Disabled
          </Button>
        </div>
      ))}
    </div>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <div style={row}>
      <Button>
        <Icon icon={Search} size="sm" />
        Search
      </Button>
      <Button variant="outlined" size="lg">
        <Icon icon={Search} />
        Search
      </Button>
    </div>
  ),
};

export const LinkButtons: Story = {
  render: () => (
    <div style={row}>
      {VARIANTS.map((variant) => (
        <LinkButton key={variant} href="#top" variant={variant}>
          {variant}
        </LinkButton>
      ))}
      <LinkButton href="#top" isPending>
        Pending
      </LinkButton>
    </div>
  ),
};

export const Links: Story = {
  render: () => (
    <p>
      Read the <Link href="#top">accent link</Link> or the{" "}
      <Link href="#top" tone="neutral">
        neutral link
      </Link>{" "}
      in running text.
    </p>
  ),
};

function Toggles() {
  const label = useId();
  const [billing, setBilling] = useState<string>("monthly");
  return (
    <div className="sb-stack">
      <div style={row}>
        {TONES.map((tone) => (
          <ToggleButton key={tone} tone={tone} defaultSelected>
            {tone} chosen
          </ToggleButton>
        ))}
        {VARIANTS.map((variant) => (
          <ToggleButton key={variant} variant={variant}>
            {variant}
          </ToggleButton>
        ))}
        <ToggleButton isDisabled>Disabled</ToggleButton>
      </div>
      <div style={row}>
        {VARIANTS.map((variant) => (
          <ToggleButton key={variant} variant={variant} tone="accent" defaultSelected>
            {variant} chosen
          </ToggleButton>
        ))}
      </div>
      <div style={{ display: "grid", gap: "var(--dc-space-2)", justifyItems: "start" }}>
        <Heading level={3} id={label}>
          Billing: {billing}
        </Heading>
        <ToggleButtonGroup
          aria-labelledby={label}
          selectedKeys={[billing]}
          onSelectionChange={(keys) => setBilling(String([...keys][0] ?? billing))}
        >
          <ToggleButton id="monthly">Monthly</ToggleButton>
          <ToggleButton id="yearly">Yearly</ToggleButton>
          <ToggleButton id="lifetime">Lifetime</ToggleButton>
        </ToggleButtonGroup>
        {SIZES.map((size) => (
          <ToggleButtonGroup key={size} aria-label={`Size ${size}`} size={size} defaultSelectedKeys={["a"]}>
            <ToggleButton id="a">Size {size}</ToggleButton>
            <ToggleButton id="b">B</ToggleButton>
          </ToggleButtonGroup>
        ))}
      </div>
    </div>
  );
}

export const ToggleButtons: Story = { render: () => <Toggles /> };

export const SegmentedLinkRow: Story = {
  render: () => (
    <div className="sb-stack">
      {SIZES.map((size) => (
        <SegmentedLinks
          key={size}
          aria-label={`Range, size ${size}`}
          size={size}
          items={[
            { href: "#7d", label: "7 days", current: false },
            { href: "#30d", label: "30 days", current: true },
            { href: "#90d", label: "90 days", current: false },
          ]}
        />
      ))}
    </div>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ maxInlineSize: 320, display: "grid", gap: "var(--dc-space-3)", justifyItems: "start" }}>
      <Button>Enregistrer les modifications et continuer vers la facturation</Button>
      <Button variant="outlined" isPending>
        Speichern und weiter zur Abrechnung
      </Button>
      <ToggleButtonGroup aria-label="Abrechnung" defaultSelectedKeys={["a"]}>
        <ToggleButton id="a">Monatlich</ToggleButton>
        <ToggleButton id="b">Jährlich</ToggleButton>
        <ToggleButton id="c">Einmalig bezahlen</ToggleButton>
      </ToggleButtonGroup>
      <SegmentedLinks
        aria-label="Zeitraum"
        items={[
          { href: "#7", label: "7 Tage", current: false },
          { href: "#30", label: "30 Tage", current: true },
          { href: "#90", label: "90 Tage", current: false },
        ]}
      />
    </div>
  ),
};
