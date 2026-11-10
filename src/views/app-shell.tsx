import { Menu } from "lucide-react";
import { type MouseEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Link as AriaLink } from "react-aria-components";
import { Button } from "../button/index.ts";
import { Drawer } from "../dialog/index.ts";
import { useStrings } from "../i18n/index.ts";
import { Icon, type LucideIcon } from "../icons/index.ts";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import "./app-shell.css";

export interface AppShellNavItem {
  id: string;
  /** The words of the link. They are the link's name; the icon is decoration. */
  label: string;
  href: string;
  /** A `lucide-react` icon, drawn beside the label and hidden from assistive technology. */
  icon?: LucideIcon;
  /** Marks the page being shown with `aria-current="page"`. */
  current?: boolean;
  /** Pages under this one, listed in a sub-list beneath it. */
  children?: AppShellNavItem[];
}

export interface AppShellProps {
  /** The product's mark, usually a link home. It sits at the top of the sidebar and in the phone bar. */
  logo: ReactNode;
  /** Names the navigation landmark. Product wording, so the caller writes it. */
  navLabel: string;
  nav: AppShellNavItem[];
  /** A bar above the content that stays in view while the page scrolls. */
  header?: ReactNode;
  /** Pinned to the bottom of the sidebar, such as links or an account menu. */
  sidebarFooter?: ReactNode;
  /** Notices across the top of the content, above the page itself. */
  banner?: ReactNode;
  children: ReactNode;
  className?: string;
}

function NavList({ items, nested }: { items: AppShellNavItem[]; nested?: boolean }) {
  return (
    <ul className="dc-shell-list" data-nested={nested ? "" : undefined}>
      {items.map((item) => (
        <li key={item.id}>
          <AriaLink
            className="dc-shell-link"
            href={item.href}
            aria-current={item.current ? "page" : undefined}
          >
            {item.icon ? <Icon icon={item.icon} size="md" /> : null}
            <span className="dc-shell-link-label">{item.label}</span>
          </AriaLink>
          {item.children?.length ? <NavList items={item.children} nested /> : null}
        </li>
      ))}
    </ul>
  );
}

/**
 * The frame of a signed-in app: a navigation sidebar beside the content on a
 * wide screen, and on a phone a bar with a menu button that opens the same
 * navigation in a drawer from the start edge. Both are always
 * rendered and CSS shows one, so a server-rendered phone has no sidebar to flash. A skip link comes first and
 * moves focus to the main landmark. The sidebar and `header` stay in view as
 * the page scrolls, well below any overlay. `logo` is rendered twice, one copy
 * always hidden, so it must not carry an `id`.
 */
export function AppShell({
  logo,
  navLabel,
  nav,
  header,
  sidebarFooter,
  banner,
  children,
  className,
}: AppShellProps) {
  const t = useStrings();
  const narrow = useIsNarrow();
  const [menuOpen, setMenuOpen] = useState(false);
  const main = useRef<HTMLElement>(null);
  const mainId = useId();

  // A drawer left open on a phone must not come back by itself after the screen has been wide.
  useEffect(() => {
    if (!narrow) setMenuOpen(false);
  }, [narrow]);

  const navigation = (
    <nav aria-label={navLabel} className="dc-shell-nav">
      <NavList items={nav} />
    </nav>
  );

  // The anchor alone would scroll; focusing the landmark is what moves a
  // keyboard or screen reader user's place.
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    main.current?.focus();
  };

  return (
    <div className={className ? `dc-shell ${className}` : "dc-shell"}>
      <a className="dc-shell-skip" href={`#${mainId}`} onClick={skip}>
        {t("skipToContent")}
      </a>
      {/* Both layouts are always drawn and CSS shows one, so the first paint is right before any script runs. */}
      <header className="dc-shell-topbar">
        <div className="dc-shell-logo">{logo}</div>
        <Drawer
          title={t("menu")}
          placement="start"
          narrowPlacement="start"
          isOpen={menuOpen}
          onOpenChange={setMenuOpen}
          trigger={
            <Button variant="plain" tone="neutral" className="dc-shell-menu" aria-label={t("menu")}>
              <Icon icon={Menu} size="md" />
            </Button>
          }
        >
          {/* Choosing a link goes somewhere, so the drawer is done. Captured, because a React Aria link stops the click from bubbling. */}
          <div
            className="dc-shell-drawer-body"
            onClickCapture={(event) => {
              if ((event.target as HTMLElement).closest("a")) setMenuOpen(false);
            }}
          >
            {navigation}
            {sidebarFooter ? <div className="dc-shell-footer">{sidebarFooter}</div> : null}
          </div>
        </Drawer>
      </header>
      <div className="dc-shell-sidebar">
        <header className="dc-shell-logo">{logo}</header>
        {navigation}
        {sidebarFooter ? <div className="dc-shell-footer">{sidebarFooter}</div> : null}
      </div>
      <div className="dc-shell-body">
        {header ? <div className="dc-shell-header">{header}</div> : null}
        <main id={mainId} ref={main} tabIndex={-1} className="dc-shell-main">
          {banner ? <div className="dc-shell-banner">{banner}</div> : null}
          {children}
        </main>
      </div>
    </div>
  );
}
