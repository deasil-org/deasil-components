import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../button/index.ts";
import { ChartFrame } from "./chart-frame.tsx";
import { seriesColour } from "./plot.ts";

const meta = {
  title: "Charts/ChartFrame",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const chart = (
  <svg viewBox="0 0 300 80" width="100%" height="80" aria-hidden="true" focusable="false">
    <path className="dc-chart-line" d="M0 60L75 40L150 50L225 20L300 30" fill="none" strokeWidth="2" style={{ stroke: seriesColour(0) }} />
    <path className="dc-chart-line" d="M0 70L75 65L150 60L225 55L300 50" fill="none" strokeWidth="2" strokeDasharray="6 4" style={{ stroke: seriesColour(1) }} />
  </svg>
);

const table = (
  <table>
    <caption>Visitors by day</caption>
    <tbody>
      <tr><th scope="row">Mon</th><td>120</td></tr>
      <tr><th scope="row">Tue</th><td>180</td></tr>
    </tbody>
  </table>
);

export const Ready: Story = { render: () => <ChartFrame title="Visitors" status="ready" table={table}>{chart}</ChartFrame> };

export const Loading: Story = { render: () => <ChartFrame title="Visitors" status="loading">{chart}</ChartFrame> };

export const Empty: Story = { render: () => <ChartFrame title="Visitors" status="empty">{chart}</ChartFrame> };

export const EmptyWithAction: Story = {
  render: () => (
    <ChartFrame
      title="Visitors"
      status="empty"
      empty={{ title: "Waiting for the first visit", description: "It appears here within seconds.", action: <Button>Check the install</Button> }}
    >
      {chart}
    </ChartFrame>
  ),
};

export const ErrorWithRetry: Story = {
  render: () => <ChartFrame title="Visitors" status="error" onRetry={() => {}} />,
};

export const Partial: Story = {
  render: () => <ChartFrame title="Visitors" status="partial" table={table}>{chart}</ChartFrame>,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <ChartFrame title="Besucherinnen und Besucher nach Land und Gerät im gewählten Zeitraum" status="ready" table={table}>
      {chart}
    </ChartFrame>
  ),
};
