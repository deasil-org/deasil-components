import { type ReactNode, useEffect, useRef } from "react";
import { Link as AriaLink } from "react-aria-components";
import { revealInside } from "./reveal.ts";
import "./tabs.css";

export interface TabLink {
  href: string;
  label: ReactNode;
  /** Marks the link for the page being shown. */
  current: boolean;
}

export interface TabLinksProps {
  /** Names the navigation for assistive technology. */
  label: string;
  items: TabLink[];
  className?: string;
}

/**
 * The tab underline for views that are pages of their own, such as Top pages
 * and Entry pages. Each is a real link, so it works before scripts load and
 * can be shared, and the current one is marked `aria-current="page"`. This is
 * a navigation, not a tablist. On a phone the links scroll sideways in one
 * line, with the current one brought into view.
 */
export function TabLinks({ label, items, className }: TabLinksProps) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const current = list.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (list.current && current) revealInside(list.current, current);
  }, []);
  return (
    <nav aria-label={label} className={className ? `dc-tab-links ${className}` : "dc-tab-links"}>
      <ul ref={list} className="dc-tab-list">
        {items.map((item) => (
          <li key={item.href}>
            <AriaLink className="dc-tab" href={item.href} aria-current={item.current ? "page" : undefined}>
              {item.label}
            </AriaLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
