import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "../button/index.ts";
import { ErrorPage } from "./error-page.tsx";

const meta = {
  title: "ErrorPage",
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <main><Story /></main>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const NotFound: Story = {
  render: () => (
    <ErrorPage
      status={404}
      title="Page not found"
      message="The address may have changed, or the page may have been removed."
      action={<Button variant="outlined" tone="neutral">Back to the start</Button>}
    />
  ),
};

export const ServerError: Story = {
  render: () => (
    <ErrorPage
      status={500}
      title="Something went wrong"
      message="We could not finish that request. Try again in a moment."
      action={<Button>Try again</Button>}
    />
  ),
};

export const WithoutAction: Story = {
  render: () => <ErrorPage status={403} title="Not allowed" message="You do not have access to this page." />,
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <ErrorPage
      status={404}
      title="Seite nicht gefunden"
      message="Die Adresse hat sich möglicherweise geändert, oder die Seite wurde entfernt."
      action={<Button variant="outlined" tone="neutral">Zurück zur Startseite</Button>}
    />
  ),
};
