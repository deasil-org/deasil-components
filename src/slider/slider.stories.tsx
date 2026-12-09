import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { Slider } from "./slider.tsx";

const meta = {
  title: "Slider",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const PERCENT: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 0 };

export const Sliders: Story = {
  render: () => (
    <div className="sb-stack" style={{ maxWidth: "24rem" }}>
      <Slider label="Volume" minValue={0} maxValue={1} step={0.01} defaultValue={0.6} formatOptions={PERCENT} />
      <Slider label="Zoom" minValue={50} maxValue={200} step={10} defaultValue={100} />
      <Slider aria-label="Volume for the video" minValue={0} maxValue={1} step={0.01} defaultValue={0.3} formatOptions={PERCENT} />
      <Slider label="Without the figure" defaultValue={40} showValue={false} />
      <Slider label="Disabled" defaultValue={70} isDisabled />
    </div>
  ),
};

export const Upright: Story = {
  render: () => (
    <div style={{ display: "flex", gap: "var(--dc-space-6)" }}>
      {["Music", "Video", "Call"].map((name, index) => (
        <Slider
          key={name}
          label={name}
          orientation="vertical"
          minValue={0}
          maxValue={1}
          step={0.01}
          defaultValue={0.3 + index * 0.25}
          formatOptions={PERCENT}
        />
      ))}
    </div>
  ),
};

function Controlled() {
  const [value, setValue] = useState(0.5);
  const [settled, setSettled] = useState(0.5);
  return (
    <div className="sb-stack" style={{ maxWidth: "24rem" }}>
      <Slider
        label="Volume"
        minValue={0}
        maxValue={1}
        step={0.01}
        value={value}
        onChange={setValue}
        onChangeEnd={setSettled}
        formatOptions={PERCENT}
      />
      <p>Saved at {Math.round(settled * 100)}% when the drag ends.</p>
    </div>
  );
}

export const ChangeAndEnd: Story = { render: () => <Controlled /> };
