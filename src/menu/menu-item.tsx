import { Check, ChevronRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  Header,
  Keyboard,
  MenuItem as AriaMenuItem,
  type MenuItemProps as AriaMenuItemProps,
  MenuSection as AriaMenuSection,
  type MenuSectionProps as AriaMenuSectionProps,
  Separator,
  Text,
} from "react-aria-components";
import { Icon } from "../icons/index.ts";
import "../select/option.css";
import "./menu.css";

export type MenuItemTone = "neutral" | "danger";

export interface MenuItemProps extends Omit<AriaMenuItemProps, "children" | "className" | "textValue"> {
  label: string;
  description?: string;
  icon?: LucideIcon;
  /** A keyboard shortcut to show beside the label, such as "Ctrl+R". It is described, not part of the name. */
  shortcut?: string;
  /** `danger` is for destructive actions. */
  tone?: MenuItemTone;
}

/**
 * One action or link in a `Menu`. An item with `href` is a link; the others
 * call `onAction`. A chosen item carries a check, so it is never shown by
 * colour alone. It is drawn with the same rules as a `Select` option.
 */
export function MenuItem({ label, description, icon, shortcut, tone = "neutral", ...props }: MenuItemProps) {
  return (
    <AriaMenuItem
      {...props}
      textValue={label}
      className="dc-option dc-menu-item"
      data-tone={tone}
      data-dc-key={props.id}
    >
      {({ isSelected, selectionMode, hasSubmenu }) => (
        <>
          {icon ? <Icon icon={icon} size="sm" className="dc-option-icon" /> : null}
          <span className="dc-option-text">
            <Text slot="label" className="dc-option-label">
              {label}
            </Text>
            {description ? (
              <Text slot="description" className="dc-option-description">
                {description}
              </Text>
            ) : null}
          </span>
          {shortcut ? <Keyboard className="dc-menu-shortcut">{shortcut}</Keyboard> : null}
          {hasSubmenu ? <Icon icon={ChevronRight} size="sm" className="dc-menu-chevron" /> : null}
          {selectionMode !== "none" && isSelected ? <Icon icon={Check} size="sm" className="dc-option-check" /> : null}
        </>
      )}
    </AriaMenuItem>
  );
}

export interface MenuSectionProps extends Omit<AriaMenuSectionProps<object>, "children" | "className"> {
  title: string;
  children: ReactNode;
}

/** A titled group of items. The title names the group for assistive technology. */
export function MenuSection({ title, children, ...props }: MenuSectionProps) {
  return (
    <AriaMenuSection {...props} className="dc-option-section">
      <Header className="dc-option-section-title">{title}</Header>
      {children}
    </AriaMenuSection>
  );
}

/** A line between groups of items. */
export function MenuSeparator() {
  return <Separator className="dc-menu-separator" />;
}

/** An item given as data, for `MenuItems`. */
export interface MenuEntry {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  shortcut?: string;
  tone?: MenuItemTone;
  href?: string;
  onAction?: () => void;
}

/**
 * Items given as data, to place inside a `Menu`. It renders the same
 * `MenuItem` elements as writing them out.
 */
export function MenuItems({ items }: { items: MenuEntry[] }) {
  return (
    <>
      {items.map((item) => (
        <MenuItem key={item.id} {...item} />
      ))}
    </>
  );
}
