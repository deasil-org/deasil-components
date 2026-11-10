import { useEffect, useRef, type ReactNode } from "react";
import { Link as AriaLink } from "react-aria-components";
import type { ButtonSize } from "./button.tsx";
import "./segmented-links.css";

export interface SegmentedLink {
  href: string;
  label: ReactNode;
  /** Marks the link for the page being shown. */
  current: boolean;
}

export interface SegmentedLinksProps {
  /** Names the navigation for assistive technology. */
  "aria-label": string;
  items: SegmentedLink[];
  /** Defaults to `md`. */
  size?: ButtonSize;
  className?: string;
}

/**
 * The pill of ToggleButtonGroup where each option is its own URL, such as range
 * presets: real links, so they work before scripts load and can be shared, with
 * the current one marked `aria-current="page"`.
 */
export function SegmentedLinks({ "aria-label": label, items, size = "md", className }: SegmentedLinksProps) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (nav.current) revealCurrent(nav.current);
  }, []);
  return (
    <nav
      ref={nav}
      aria-label={label}
      className={className ? `dc-segmented-links ${className}` : "dc-segmented-links"}
      data-size={size}
    >
      <ul className="dc-segmented">
        {items.map((item) => (
          <li key={item.href}>
            <AriaLink
              className="dc-segmented-item"
              href={item.href}
              aria-current={item.current ? "page" : undefined}
            >
              {item.label}
            </AriaLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * On a phone a row of choices scrolls sideways, in the nav or in a box around
 * it. The current one is brought to the middle of that box, so the page opens
 * showing what is chosen.
 */
function revealCurrent(nav: HTMLElement): void {
  const current = nav.querySelector<HTMLElement>('[aria-current="page"]');
  // The nav, or one of the two boxes around it: never anything further out,
  // which might scroll for reasons of its own.
  const box = [nav, nav.parentElement, nav.parentElement?.parentElement].find(
    (each): each is HTMLElement => !!each && each.scrollWidth > each.clientWidth,
  );
  if (!current || !box) return;
  const shown = box.getBoundingClientRect();
  const link = current.getBoundingClientRect();
  if (link.left >= shown.left && link.right <= shown.right) return;
  box.scrollLeft += link.left - shown.left - (shown.width - link.width) / 2;
}
