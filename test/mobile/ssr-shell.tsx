import { LayoutDashboard, Settings } from "lucide-react";
import { renderToString } from "react-dom/server";
import { AppShell } from "../../src/views/index.ts";

/** What the server sends for an AppShell: the markup of a first paint, before any script has run. */
export function markup(): string {
  return renderToString(
    <AppShell
      logo={<a href="#home">Acme</a>}
      navLabel="Main"
      nav={[
        { id: "overview", label: "Overview", href: "#overview", icon: LayoutDashboard, current: true },
        { id: "settings", label: "Settings", href: "#settings", icon: Settings },
      ]}
      header={<strong>Workspace</strong>}
    >
      <h1>Overview</h1>
    </AppShell>,
  );
}
