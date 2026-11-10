import { CalendarDate } from "@internationalized/date";
import { act } from "@testing-library/react";
import { Search } from "lucide-react";
import type { ReactElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Button, DialogTrigger, Input, TextField } from "react-aria-components";
import { describe, expect, it, vi } from "vitest";
import * as main from "../src/index.ts";
import * as icons from "../src/icons/index.ts";
import * as charts from "../src/charts/index.ts";
import { squares } from "../src/charts/choropleth-fixture.ts";
import * as views from "../src/views/index.ts";
import { Icon } from "../src/icons/index.ts";
import {
  CharacterCount,
  FieldDescription,
  FieldErrorText,
  FieldGroup,
  FieldLabel,
} from "../src/shared/field.tsx";
import { ResponsiveOverlay } from "../src/shared/responsive-overlay.tsx";

/**
 * A minimal, valid use of every component, keyed by its export name. Each
 * component adds its own entry; the guard below fails if one is missing.
 */
export const FIXTURES: Record<string, () => ReactElement> = {
  Heading: () => <main.Heading level={2}>Title</main.Heading>,
  Text: () => <main.Text>Body</main.Text>,
  Code: () => <main.Code>npm install</main.Code>,
  Eyebrow: () => <main.Eyebrow>Section</main.Eyebrow>,
  Prose: () => (
    <main.Prose>
      <p>Paragraph</p>
    </main.Prose>
  ),
  Button: () => <main.Button isPending>Save</main.Button>,
  LinkButton: () => (
    <main.LinkButton href="/pricing" variant="soft" tone="success">
      Pricing
    </main.LinkButton>
  ),
  Link: () => <main.Link href="/docs">Docs</main.Link>,
  ToggleButton: () => <main.ToggleButton defaultSelected>Bold</main.ToggleButton>,
  ToggleButtonGroup: () => (
    <main.ToggleButtonGroup aria-label="Billing" defaultSelectedKeys={["monthly"]}>
      <main.ToggleButton id="monthly">Monthly</main.ToggleButton>
      <main.ToggleButton id="yearly">Yearly</main.ToggleButton>
    </main.ToggleButtonGroup>
  ),
  SegmentedLinks: () => (
    <main.SegmentedLinks
      label="Range"
      items={[
        { href: "/7d", label: "7 days", current: false },
        { href: "/30d", label: "30 days", current: true },
      ]}
    />
  ),
  TextField: () => (
    <main.TextField label="Name" description="Shown on invoices" maxLength={40} showValid isPending />
  ),
  SearchField: () => <main.SearchField label="Search" defaultValue="usage" />,
  NumberField: () => (
    <main.NumberField label="Seats" defaultValue={3} formatOptions={{ style: "decimal" }} />
  ),
  Checkbox: () => (
    <main.Checkbox isIndeterminate description="Help" isInvalid errorMessage="Required">
      Terms
    </main.Checkbox>
  ),
  CheckboxGroup: () => (
    <main.CheckboxGroup label="Notify" necessity="optional" description="Pick any">
      <main.Checkbox value="a">A</main.Checkbox>
      <main.Checkbox value="b">B</main.Checkbox>
    </main.CheckboxGroup>
  ),
  RadioGroup: () => (
    <main.RadioGroup label="Plan" name="plan" defaultValue="a">
      <main.Radio value="a" description="First">
        A
      </main.Radio>
      <main.Radio value="b">B</main.Radio>
    </main.RadioGroup>
  ),
  Radio: () => (
    <main.RadioGroup label="Plan" name="plan">
      <main.Radio value="a">A</main.Radio>
    </main.RadioGroup>
  ),
  Switch: () => (
    <main.Switch defaultSelected description="Help">
      Alerts
    </main.Switch>
  ),
  Select: () => (
    <main.Select
      label="Country"
      description="Where you live"
      defaultSelectedKey="fr"
      isPending
      items={[
        { id: "ca", label: "Canada" },
        { id: "fr", label: "France" },
      ]}
    />
  ),
  ComboBox: () => (
    <main.ComboBox
      label="Country"
      description="Where you live"
      defaultSelectedKey="fr"
      isPending
      items={[
        { id: "ca", label: "Canada" },
        { id: "fr", label: "France" },
      ]}
    />
  ),
  SelectOption: () => (
    <main.Select label="Country" defaultSelectedKey="fr">
      <main.SelectOption id="fr" label="France" />
    </main.Select>
  ),
  SelectSection: () => (
    <main.ComboBox label="Region" defaultSelectedKey="fr">
      <main.SelectSection title="Europe">
        <main.SelectOption id="fr" label="France" />
      </main.SelectSection>
    </main.ComboBox>
  ),
  Menu: () => (
    <main.Menu label="Actions" trigger={<Button>Open</Button>} defaultOpen>
      <main.MenuItem id="rename" label="Rename" shortcut="F2" />
      <main.MenuSeparator />
      <main.MenuItem id="delete" label="Delete" tone="danger" />
    </main.Menu>
  ),
  MenuItem: () => (
    <main.Menu label="Actions" trigger={<Button>Open</Button>}>
      <main.MenuItem id="rename" label="Rename" description="Change the name" />
    </main.Menu>
  ),
  MenuItems: () => (
    <main.Menu label="Account" trigger={<Button>Open</Button>}>
      <main.MenuItems items={[{ id: "profile", label: "Profile", href: "/profile" }]} />
    </main.Menu>
  ),
  MenuSection: () => (
    <main.Menu label="Actions" trigger={<Button>Open</Button>}>
      <main.MenuSection title="Edit">
        <main.MenuItem id="cut" label="Cut" />
      </main.MenuSection>
    </main.Menu>
  ),
  MenuSeparator: () => (
    <main.Menu label="Actions" trigger={<Button>Open</Button>}>
      <main.MenuItem id="a" label="A" />
      <main.MenuSeparator />
      <main.MenuItem id="b" label="B" />
    </main.Menu>
  ),
  SubmenuTrigger: () => (
    <main.Menu label="Actions" trigger={<Button>Open</Button>}>
      <main.SubmenuTrigger id="share" label="Share">
        <main.MenuItem id="email" label="Email" />
      </main.SubmenuTrigger>
    </main.Menu>
  ),
  ListBox: () => (
    <main.ListBox label="Country" selectionMode="single" defaultSelectedKeys={["fr"]}>
      <main.SelectOption id="ca" label="Canada" />
      <main.SelectOption id="fr" label="France" />
    </main.ListBox>
  ),
  Table: () => (
    <main.Table
      caption="Pages"
      columns={[
        { id: "path", label: "Page", sortable: true },
        { id: "views", label: "Views", numeric: true },
      ]}
      rows={[
        { id: "a", path: "/a", views: 3 },
        { id: "b", path: "/b", views: 2 },
      ]}
      rowKey={(row) => row.id}
      cell={(row, column) => String(row[column as "path" | "views"])}
      sort={{ column: "path", direction: "ascending" }}
      selectionMode="multiple"
      narrowLayout="cards"
    />
  ),
  Pagination: () => <main.Pagination label="Pages" page={2} pages={3} setPage={() => {}} />,
  Form: () => (
    <main.Form labelPlacement="side" isPending lockWhilePending>
      <main.TextField label="Email" name="email" type="email" isRequired />
      <main.Button type="submit">Send</main.Button>
    </main.Form>
  ),
  Fieldset: () => (
    <main.Fieldset legend="Address" description="Where we send invoices">
      <main.TextField label="Street" />
    </main.Fieldset>
  ),
  FormActions: () => (
    <main.FormActions align="end">
      <main.Button>Save</main.Button>
    </main.FormActions>
  ),
  FormMessage: () => (
    <main.FormMessage
      tone="danger"
      title="Check these fields"
      errors={[{ fieldId: "email", message: "Enter an email address" }]}
    />
  ),
  CodeField: () => <main.CodeField name="code" label="Code" autoSubmit />,
  Icon: () => <Icon icon={Search} label="Search" />,
  TagGroup: () => (
    <main.TagGroup label="Filters" onRemove={() => {}} selectionMode="multiple" defaultSelectedKeys={["a"]}>
      <main.Tag id="a">Country</main.Tag>
      <main.Tag id="b">Page</main.Tag>
    </main.TagGroup>
  ),
  Tag: () => (
    <main.TagGroup label="Filters" onRemove={() => {}}>
      <main.Tag id="a">Country</main.Tag>
    </main.TagGroup>
  ),
  Badge: () => (
    <main.Badge variant="solid" tone="success">
      Active
    </main.Badge>
  ),
  Meter: () => (
    <main.Meter
      label="Events"
      value={30}
      marks={[
        { at: 50, label: "50", current: true },
        { at: 100, label: "100" },
      ]}
      scale="stepped"
    />
  ),
  ProgressBar: () => <main.ProgressBar label="Importing" isIndeterminate />,
  Skeleton: () => <main.Skeleton lines={4} />,
  EmptyState: () => (
    <main.EmptyState
      icon={Search}
      title="No results"
      description="Try another search."
      action={<main.Button>Clear</main.Button>}
    />
  ),
  Tabs: () => (
    <main.Tabs defaultSelectedKey="pages">
      <main.TabList aria-label="Reports">
        <main.Tab id="overview">Overview</main.Tab>
        <main.Tab id="pages">Pages</main.Tab>
      </main.TabList>
      <main.TabPanel id="overview">Overview</main.TabPanel>
      <main.TabPanel id="pages">Pages</main.TabPanel>
    </main.Tabs>
  ),
  TabList: () => (
    <main.Tabs>
      <main.TabList aria-label="Reports">
        <main.Tab id="a">A</main.Tab>
      </main.TabList>
      <main.TabPanel id="a">A</main.TabPanel>
    </main.Tabs>
  ),
  Tab: () => (
    <main.Tabs>
      <main.TabList aria-label="Reports">
        <main.Tab id="a" isDisabled>
          A
        </main.Tab>
        <main.Tab id="b">B</main.Tab>
      </main.TabList>
      <main.TabPanel id="b">B</main.TabPanel>
    </main.Tabs>
  ),
  TabPanel: () => (
    <main.Tabs>
      <main.TabList aria-label="Reports">
        <main.Tab id="a">A</main.Tab>
      </main.TabList>
      <main.TabPanel id="a">A</main.TabPanel>
    </main.Tabs>
  ),
  TabLinks: () => (
    <main.TabLinks
      label="Pages"
      items={[
        { href: "/top", label: "Top pages", current: true },
        { href: "/entry", label: "Entry pages", current: false },
      ]}
    />
  ),
  Breadcrumbs: () => (
    <main.Breadcrumbs
      items={[{ label: "Projects", href: "/projects" }, { label: "Site", href: "/site" }, { label: "Funnels" }]}
    />
  ),
  Disclosure: () => (
    <main.Disclosure title="What is stored?" defaultExpanded headingLevel={2}>
      Nothing personal.
    </main.Disclosure>
  ),
  DisclosureGroup: () => (
    <main.DisclosureGroup allowsMultipleExpanded defaultExpandedKeys={["a"]}>
      <main.Disclosure id="a" title="First">
        One
      </main.Disclosure>
      <main.Disclosure id="b" title="Second">
        Two
      </main.Disclosure>
    </main.DisclosureGroup>
  ),
  FieldLabel: () => <FieldLabel necessity="required">Email</FieldLabel>,
  FieldDescription: () => <FieldDescription>Help text</FieldDescription>,
  FieldErrorText: () => (
    <TextField isInvalid>
      <Input aria-label="Email" />
      <FieldErrorText>Enter an address</FieldErrorText>
    </TextField>
  ),
  FieldGroup: () => (
    <TextField aria-label="Price">
      <FieldGroup prefix={<span>$</span>} suffix={<span>USD</span>}>
        <Input />
      </FieldGroup>
    </TextField>
  ),
  CharacterCount: () => <CharacterCount value="hello" max={20} />,
  Dialog: () => <main.Dialog title="Rename" showClose>Contents</main.Dialog>,
  Modal: () => (
    <main.Modal title="Edit profile" size="lg" trigger={<Button>Open</Button>} defaultOpen>
      Contents
    </main.Modal>
  ),
  AlertDialog: () => (
    <main.AlertDialog
      title="Delete site"
      trigger={<Button>Open</Button>}
      confirmLabel="Delete"
      onConfirm={() => {}}
      confirmText="my-site"
      defaultOpen
    >
      This cannot be undone.
    </main.AlertDialog>
  ),
  Drawer: () => (
    <main.Drawer title="Filters" placement="start" trigger={<Button>Open</Button>} defaultOpen>
      Contents
    </main.Drawer>
  ),
  Popover: () => (
    <main.Popover label="Share" trigger={<Button>Open</Button>} defaultOpen>
      Contents
    </main.Popover>
  ),
  Tooltip: () => (
    <main.Tooltip content="Save the draft">
      <Button>Save</Button>
    </main.Tooltip>
  ),
  // Fixed dates, never today(), so the server and the client draw the same text.
  DateRangePicker: () => (
    <main.DateRangePicker
      label="Period"
      description="Pick two days"
      necessity="required"
      defaultValue={{ start: new CalendarDate(2026, 3, 10), end: new CalendarDate(2026, 3, 14) }}
      minValue={new CalendarDate(2026, 1, 1)}
      maxValue={new CalendarDate(2026, 12, 31)}
      presets={[
        {
          id: "march",
          label: "March",
          range: { start: new CalendarDate(2026, 3, 1), end: new CalendarDate(2026, 3, 31) },
        },
      ]}
    />
  ),
  CopyButton: () => <main.CopyButton value="npm install" />,
  CodePanel: () => (
    <main.CodePanel
      label="Install"
      tabs={[
        { id: "npm", label: "npm", language: "terminal", code: "npm install", caption: "Then restart." },
        { id: "pnpm", label: "pnpm", code: "pnpm add" },
      ]}
    />
  ),
  Container: () => <main.Container>Content</main.Container>,
  Section: () => (
    <main.Section heading="Pricing" headingLevel={3} surface="raised">
      Plans
    </main.Section>
  ),
  LanguageSelect: () => (
    <main.LanguageSelect
      locales={[
        { id: "en", name: "English" },
        { id: "fr", name: "Français" },
      ]}
      value="fr"
      onChange={() => {}}
    />
  ),
  ChartFrame: () => (
    <charts.ChartFrame title="Visitors" status="ready" table={<table><tbody><tr><td>1</td></tr></tbody></table>}>
      <svg viewBox="0 0 10 10" aria-hidden="true" />
    </charts.ChartFrame>
  ),
  BarList: () => (
    <charts.BarList
      title="Sources"
      labelHeading="Source"
      valueHeading="Visitors"
      total={100}
      rows={[{ label: "Google", value: 60 }, { label: "Direct", value: 30 }]}
    />
  ),
  ReportTable: () => (
    <charts.ReportTable
      caption="Countries"
      nameHeading="Country"
      valueHeading="Visitors"
      denominator={100}
      previousTitle="previous 30 days"
      narrowLayout="cards"
      rows={[{ value: "ca", label: "Canada", count: 60, previous: 40 }]}
    />
  ),
  LineChart: () => (
    <charts.LineChart
      title="Visitors"
      points={[3, 5, 4, 8, 6].map((value, i) => ({ label: `2026-09-0${i + 1}`, value }))}
    />
  ),
  MultiLineChart: () => (
    <charts.MultiLineChart
      title="Visitors by country"
      series={{
        bucket: "day",
        lines: ["Canada", "Brazil"].map((label, n) => ({
          value: label,
          label,
          points: [3, 5, 4, 8, 6].map((value, i) => ({ label: `2026-09-0${i + 1}`, value: value + n })),
        })),
      }}
    />
  ),
  RetentionChart: () => (
    <charts.RetentionChart
      title="Weekly cohorts"
      cohorts={[
        { week: "2026-08-03", offset: 0, count: 40 },
        { week: "2026-08-03", offset: 1, count: 20 },
        { week: "2026-08-10", offset: 0, count: 30 },
        { week: "2026-08-10", offset: 1, count: 9 },
      ]}
    />
  ),
  Choropleth: () => <charts.Choropleth title="Sales by region" geography={squares()} values={{ AA: 100, BB: 10, XX: 3 }} href={(id) => `#${id}`} />,
  AppShell: () => (
    <views.AppShell
      logo={<a href="/">Acme</a>}
      navLabel="Main"
      nav={[
        { id: "overview", label: "Overview", href: "/overview", icon: Search, current: true },
        { id: "settings", label: "Settings", href: "/settings", children: [{ id: "members", label: "Members", href: "/settings/members" }] },
      ]}
      header={<p>Header</p>}
      sidebarFooter={<p>Footer</p>}
      banner={<p>Notice</p>}
    >
      <views.PageHeader title="Overview" eyebrow="Reports" description="This week" actions={<main.Button>Export</main.Button>} />
    </views.AppShell>
  ),
  AuthLayout: () => (
    <views.AuthLayout logo={<a href="/">Acme</a>} title="Sign in" description="Use your details." aside={<p>Side note</p>} footer={<p>Footer</p>}>
      <form aria-label="Sign in">
        <main.TextField label="Email" />
      </form>
    </views.AuthLayout>
  ),
  Hero: () => (
    <views.Hero
      eyebrow="New"
      title="Reports your team reads"
      description="One place for the numbers."
      actions={<main.LinkButton href="/start">Get started</main.LinkButton>}
      media={<img src="data:," alt="A dashboard" />}
    />
  ),
  FeatureGrid: () => (
    <views.FeatureGrid
      items={[
        { icon: Search, title: "Search", description: "Find anything.", href: "/search" },
        { title: "Reports", description: "Sent each week." },
      ]}
    />
  ),
  PricingTable: () => (
    <views.PricingTable
      plans={[
        { id: "a", name: "Starter", price: "$0", period: "per month", features: ["One project"], action: <a href="/a">Start</a> },
        { id: "b", name: "Team", price: "$29", description: "For groups.", features: ["Ten projects", "Shared access"], action: <a href="/b">Choose</a>, highlighted: true },
      ]}
    />
  ),
  Questions: () => (
    <views.Questions
      title="Questions"
      description="Short answers."
      items={[
        { id: "ssr-a", question: "What does it do?", answer: <p>It counts events.</p> },
        { id: "b", question: "What does it cost?", answer: "Nothing yet." },
      ]}
    />
  ),
  ErrorPage: () => (
    <views.ErrorPage status={404} title="Page not found" message="It may have moved." action={<a href="/">Back</a>} />
  ),
  LegalPage: () => (
    <views.LegalPage title="Terms" updated={new Date("2026-03-05T00:00:00Z")} otherDocuments={[{ href: "/privacy", label: "Privacy" }]}>
      <h2>Scope</h2>
      <p>Text.</p>
      <h2 id="changes">Changes</h2>
      <p>Text.</p>
    </views.LegalPage>
  ),
  PageHeader: () => (
    <views.PageHeader
      title="Reports"
      eyebrow="Overview"
      description="Everything this week"
      breadcrumbs={<main.Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reports" }]} />}
      actions={<main.Button>Export</main.Button>}
    />
  ),
  Sankey: () => (
    <charts.Sankey
      title="Paths"
      nodeHref={(column, step) => `#${column}-${step}`}
      flow={{
        total: 100,
        columns: [
          { index: 1, total: 100, steps: [{ step: "/", value: 100, chosen: true }], other: 0, ended: 20 },
          { index: 2, total: 80, steps: [{ step: "/pricing", value: 70, chosen: false }], other: 10, ended: 0 },
        ],
        moves: [
          { from: { column: 1, step: "/" }, to: { column: 2, step: "/pricing" }, value: 70 },
          { from: { column: 1, step: "/" }, to: { column: 2, step: null }, value: 10 },
        ],
      }}
    />
  ),
  Sparkline: () => <charts.Sparkline points={[1, 3, 2]} aria-label="Rising" />,
  StatTile: () => (
    <charts.StatTile label="Visitors" value={1234} delta={0.1} deltaLabel="vs last week" sparkline={<charts.Sparkline points={[1, 2]} />} />
  ),
  ResponsiveOverlay: () => (
    <DialogTrigger>
      <Button>Open</Button>
      <ResponsiveOverlay label="Pick one">
        <p>Contents</p>
      </ResponsiveOverlay>
    </DialogTrigger>
  ),
};

// Hooks, helpers and constants are exported beside components; a component is
// a capitalised function, and anything else capitalised that is not one is
// listed here.
const NOT_COMPONENTS = new Set<string>(["STRINGS"]);

function componentNames(module: Record<string, unknown>): string[] {
  return Object.entries(module)
    .filter(
      ([name, value]) =>
        /^[A-Z]/.test(name) &&
        !NOT_COMPONENTS.has(name) &&
        (typeof value === "function" || (typeof value === "object" && value !== null)),
    )
    .map(([name]) => name);
}

describe("fixtures", () => {
  it("covers every component exported from an entry point", () => {
    const exported = [main, icons, charts, views].flatMap((module) => componentNames(module));
    const missing = exported.filter((name) => !(name in FIXTURES));
    expect(missing, `add a FIXTURES entry for: ${missing.join(", ")}`).toEqual([]);
  });

  it("names nothing that does not exist", () => {
    const exported = new Set(
      [main, icons, charts, views].flatMap((module) => componentNames(module)),
    );
    const internal = new Set([
      "FieldLabel",
      "FieldDescription",
      "FieldErrorText",
      "FieldGroup",
      "CharacterCount",
      "ResponsiveOverlay",
    ]);
    const stale = Object.keys(FIXTURES).filter((name) => !exported.has(name) && !internal.has(name));
    expect(stale).toEqual([]);
  });
});

describe("server rendering", () => {
  it.each(Object.entries(FIXTURES))(
    "%s renders on the server and hydrates without mismatch",
    async (_name, fixture: () => ReactElement) => {
      const html = renderToString(fixture());
      const container = document.createElement("div");
      container.innerHTML = html;
      document.body.append(container);
      const onRecoverableError = vi.fn();
      let root!: ReturnType<typeof hydrateRoot>;
      await act(async () => {
        root = hydrateRoot(container, fixture(), { onRecoverableError });
      });
      act(() => root.unmount());
      container.remove();
      expect(onRecoverableError).not.toHaveBeenCalled();
    },
  );
});
