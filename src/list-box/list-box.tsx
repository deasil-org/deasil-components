import type { ReactNode } from "react";
import { ListBox as AriaListBox, type ListBoxProps as AriaListBoxProps } from "react-aria-components";
import { optionFor } from "../select/option.tsx";
import type { SelectItem } from "../select/types.ts";
import "./list-box.css";

export interface ListBoxProps
  extends Omit<AriaListBoxProps<object>, "children" | "className" | "items" | "aria-label" | "aria-labelledby"> {
  /** Names the list for assistive technology. */
  label: string;
  /** The options as data. Use `children` instead for sections. */
  items?: SelectItem[];
  /** Options and sections, as `SelectOption` and `SelectSection`. */
  children?: ReactNode;
  className?: string;
}

/**
 * A list of options on the page, not in a popup, with single or multiple
 * selection. It takes the same options and sections as `Select`, and draws
 * them the same way: a chosen option carries a check.
 */
export function ListBox({ label, items, children, className, ...props }: ListBoxProps) {
  return (
    <AriaListBox
      {...props}
      aria-label={label}
      items={items}
      className={className ? `dc-listbox dc-listbox-standalone ${className}` : "dc-listbox dc-listbox-standalone"}
    >
      {items ? optionFor : children}
    </AriaListBox>
  );
}
