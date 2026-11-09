import { Check } from "lucide-react";
import type { ReactNode } from "react";
import {
  Header,
  ListBoxItem,
  type ListBoxItemProps,
  ListBoxSection,
  Text,
} from "react-aria-components";
import { Icon } from "../icons/index.ts";
import type { SelectItem } from "./types.ts";
import "./option.css";

export interface SelectOptionProps extends Omit<ListBoxItemProps, "children" | "className" | "textValue"> {
  label: string;
  description?: string;
  icon?: SelectItem["icon"];
  /** The language the label is written in. Set on the option and on its label. */
  lang?: string;
}

/**
 * One choice in a `Select` or `ComboBox`, for lists written as children. The
 * chosen option carries a check, so it is never shown by colour alone.
 */
export function SelectOption({ label, description, icon, lang, ...props }: SelectOptionProps) {
  return (
    <ListBoxItem {...props} lang={lang} textValue={label} className="dc-option">
      {({ isSelected }) => (
        <>
          {icon ? <Icon icon={icon} size="sm" className="dc-option-icon" /> : null}
          <span className="dc-option-text">
            <Text slot="label" className="dc-option-label" lang={lang}>
              {label}
            </Text>
            {description ? (
              <Text slot="description" className="dc-option-description">
                {description}
              </Text>
            ) : null}
          </span>
          {isSelected ? <Icon icon={Check} size="sm" className="dc-option-check" /> : null}
        </>
      )}
    </ListBoxItem>
  );
}

/** A titled group of options. The title names the group for assistive technology. */
export function SelectSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <ListBoxSection className="dc-option-section">
      <Header className="dc-option-section-title">{title}</Header>
      {children}
    </ListBoxSection>
  );
}

/** The option for an item given as data. */
export function optionFor(item: SelectItem) {
  return <SelectOption key={item.id} id={item.id} label={item.label} description={item.description} icon={item.icon} lang={item.lang} />;
}
