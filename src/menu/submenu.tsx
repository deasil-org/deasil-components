import type { LucideIcon } from "lucide-react";
import { createContext, type Key, type ReactNode, useContext } from "react";
import {
  Menu as AriaMenu,
  Popover,
  SubmenuTrigger as AriaSubmenuTrigger,
} from "react-aria-components";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import { MenuItem } from "./menu-item.tsx";

/** A submenu opened inside the phone sheet, in place of the menu it came from. */
export interface SubmenuView {
  id: Key;
  label: string;
  children: ReactNode;
}

/** Set by the phone sheet's menu; a `SubmenuTrigger` inside it opens its view there. */
export const SubmenuViewContext = createContext<((view: SubmenuView) => void) | null>(null);

export interface SubmenuTriggerProps {
  /** Identifies the item. */
  id: string;
  /** Names the item and the submenu it opens. */
  label: string;
  description?: string;
  icon?: LucideIcon;
  isDisabled?: boolean;
  /** The submenu's items, sections and separators. */
  children: ReactNode;
}

/**
 * An item that opens a submenu. Beside the menu it opens as a second popover,
 * with ArrowRight, and ArrowLeft or Escape closes it. On a phone a popover
 * over a sheet is unusable, so the submenu takes the place of the menu inside
 * the same sheet, with a back item at the top.
 */
export function SubmenuTrigger({ id, label, description, icon, isDisabled, children }: SubmenuTriggerProps) {
  const narrow = useIsNarrow();
  const open = useContext(SubmenuViewContext);
  const item = (
    <MenuItem
      id={id}
      label={label}
      description={description}
      icon={icon}
      isDisabled={isDisabled}
      {...(narrow && open ? { "aria-haspopup": "menu", onPress: () => open({ id, label, children }) } : {})}
    />
  );
  if (narrow && open) return item;
  return (
    <AriaSubmenuTrigger>
      {item}
      <Popover className="dc-popover">
        <AriaMenu className="dc-menu" aria-label={label}>
          {children}
        </AriaMenu>
      </Popover>
    </AriaSubmenuTrigger>
  );
}
