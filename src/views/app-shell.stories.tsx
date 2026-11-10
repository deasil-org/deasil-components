import type { Meta, StoryObj } from "@storybook/react";
import { BarChart3, FileText, LayoutDashboard, Settings } from "lucide-react";
import { Button, Link } from "../button/index.ts";
import { AppShell, type AppShellNavItem } from "./app-shell.tsx";
import { PageHeader } from "./page-header.tsx";

const meta = {
  title: "AppShell",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const NAV: AppShellNavItem[] = [
  { id: "overview", label: "Overview", href: "#overview", icon: LayoutDashboard, current: true },
  { id: "reports", label: "Reports", href: "#reports", icon: BarChart3 },
  { id: "pages", label: "Pages", href: "#pages", icon: FileText },
  {
    id: "settings",
    label: "Settings",
    href: "#settings",
    icon: Settings,
    children: [
      { id: "general", label: "General", href: "#general" },
      { id: "members", label: "Members", href: "#members" },
    ],
  },
];

const logo = <a href="#overview">Acme</a>;

const content = (
  <PageHeader
    title="Overview"
    eyebrow="This week"
    description="How the week compares with the one before it."
    actions={<Button variant="outlined">Export</Button>}
  />
);

export const Default: Story = {
  render: () => (
    <AppShell logo={logo} navLabel="Main" nav={NAV} sidebarFooter={<Link href="#help">Help</Link>}>
      {content}
    </AppShell>
  ),
};

export const WithHeaderAndBanner: Story = {
  render: () => (
    <AppShell
      logo={logo}
      navLabel="Main"
      nav={NAV}
      header={<strong>Workspace</strong>}
      banner={<p>Your plan renews on the first of the month.</p>}
      sidebarFooter={<Link href="#help">Help</Link>}
    >
      {content}
    </AppShell>
  ),
};

export const PhoneWidth: Story = {
  parameters: { viewport: { defaultViewport: "mobile1" } },
  render: () => (
    <AppShell
      logo={logo}
      navLabel="Hauptnavigation"
      nav={[
        { id: "a", label: "Übersicht der Besucherzahlen", href: "#a", icon: LayoutDashboard, current: true },
        { id: "b", label: "Einstellungen und Mitgliederverwaltung", href: "#b", icon: Settings },
      ]}
    >
      <PageHeader
        title="Besucherzahlen im Überblick"
        description="So hat sich die Woche im Vergleich zur Vorwoche entwickelt."
        actions={<Button variant="outlined">Bericht exportieren</Button>}
      />
    </AppShell>
  ),
};
