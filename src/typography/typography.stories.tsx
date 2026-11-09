import type { Meta, StoryObj } from "@storybook/react";
import { Code } from "./code.tsx";
import { Eyebrow } from "./eyebrow.tsx";
import { Heading, type HeadingSize } from "./heading.tsx";
import { Prose } from "./prose.tsx";
import { Text, type TextSize, type TextWeight } from "./text.tsx";

const HEADING_SIZES: HeadingSize[] = ["sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "display"];
const TEXT_SIZES: TextSize[] = ["xs", "sm", "md", "lg"];
const WEIGHTS: TextWeight[] = ["regular", "medium", "semibold", "bold"];

const meta = {
  title: "Typography",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Headings: Story = {
  render: () => (
    <div className="sb-stack">
      {HEADING_SIZES.map((size) => (
        <Heading key={size} level={2} size={size}>
          Size {size}
        </Heading>
      ))}
    </div>
  ),
};

export const HeadingLevels: Story = {
  render: () => (
    <div className="sb-stack">
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading key={level} level={level}>
          Level {level}
        </Heading>
      ))}
    </div>
  ),
};

export const TextSizesAndWeights: Story = {
  render: () => (
    <div className="sb-stack">
      {TEXT_SIZES.map((size) => (
        <Text key={size} size={size}>
          Size {size}: the quick brown fox jumps over the lazy dog.
        </Text>
      ))}
      {WEIGHTS.map((weight) => (
        <Text key={weight} weight={weight}>
          Weight {weight}
        </Text>
      ))}
      <Text muted>Muted text, for secondary information.</Text>
      <Text as="span">
        Inline <Code>code</Code> in a sentence.
      </Text>
    </div>
  ),
};

export const EyebrowAboveHeading: Story = {
  render: () => (
    <div className="sb-stack">
      <Eyebrow>Features</Eyebrow>
      <Heading level={2}>What it does</Heading>
    </div>
  ),
};

export const LongForm: Story = {
  render: () => (
    <Prose>
      <h1>A long-form page</h1>
      <p>
        Prose sets headings, paragraphs, lists, <a href="#top">links</a> and <code>inline code</code>{" "}
        to a readable line length, however wide the page is.
      </p>
      <h2>Lists</h2>
      <ul>
        <li>First item</li>
        <li>Second item</li>
      </ul>
      <h2>Code</h2>
      <pre>
        <code>const answer = 42;</code>
      </pre>
      <h2>A table</h2>
      <table>
        <thead>
          <tr>
            <th scope="col">Step</th>
            <th scope="col">Size</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>md</td>
            <td>16px</td>
          </tr>
        </tbody>
      </table>
    </Prose>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <div style={{ maxInlineSize: 320 }}>
      <Prose>
        <h1>Headlines that wrap on a narrow screen</h1>
        <p>
          A very long unbroken string: <code>averyveryverylongidentifierthatwouldotherwiseforcesidewaysscrolling</code>
        </p>
      </Prose>
    </div>
  ),
};
