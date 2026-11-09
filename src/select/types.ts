import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import type { FieldErrorProps } from "react-aria-components";

/** An option given as data. */
export interface SelectItem {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  /** The language the label is written in, for screen readers: a BCP 47 tag such as `fr`. */
  lang?: string;
}

/** What `Select` and `ComboBox` take besides React Aria's own props. */
export interface ChoiceFieldProps {
  /** Names the field and, on a phone, its sheet. */
  label: string;
  description?: ReactNode;
  /** Shown while the field is invalid. A function receives the validation result. */
  errorMessage?: FieldErrorProps["children"];
  /** Writes "Required" or "Optional" after the label, in the active language. */
  necessity?: "required" | "optional";
  /** The options as data. Use `children` instead for sections. */
  items?: SelectItem[];
  /** Options and sections, as `SelectOption` and `SelectSection`. */
  children?: ReactNode;
  /** A choice is loading or being checked. Shows a spinner and marks the field busy. */
  isPending?: boolean;
  /** Replaces the spinner's accessible name, which is "Loading" in the active language. */
  loadingLabel?: string;
  className?: string;
}
