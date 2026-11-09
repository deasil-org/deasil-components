import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import {
  Button,
  Disclosure as AriaDisclosure,
  DisclosureGroup as AriaDisclosureGroup,
  DisclosurePanel,
  Heading,
  type DisclosureGroupProps as AriaDisclosureGroupProps,
  type DisclosureProps as AriaDisclosureProps,
} from "react-aria-components";
import { Icon } from "../icons/index.ts";
import "./disclosure.css";

export interface DisclosureProps extends Omit<AriaDisclosureProps, "className" | "children"> {
  /** The words on the trigger. */
  title: ReactNode;
  /** The level of the heading that holds the trigger. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  /** The panel's contents. */
  children: ReactNode;
  className?: string;
}

/**
 * A trigger that shows and hides a panel, such as one question and its answer.
 * The trigger sits in a heading and is a button that reports `aria-expanded`;
 * the chevron turns to show the state, so it does not rest on colour.
 */
export function Disclosure({ title, headingLevel = 3, children, className, ...props }: DisclosureProps) {
  return (
    <AriaDisclosure {...props} className={className ? `dc-disclosure ${className}` : "dc-disclosure"}>
      <Heading level={headingLevel} className="dc-disclosure-heading">
        <Button slot="trigger" className="dc-disclosure-trigger">
          <Icon icon={ChevronDown} size="sm" className="dc-disclosure-icon" />
          <span className="dc-disclosure-title">{title}</span>
        </Button>
      </Heading>
      <DisclosurePanel className="dc-disclosure-panel">
        <div className="dc-disclosure-content">{children}</div>
      </DisclosurePanel>
    </AriaDisclosure>
  );
}

export interface DisclosureGroupProps extends Omit<AriaDisclosureGroupProps, "className"> {
  /** Lets several disclosures stay open. By default opening one closes the others. */
  allowsMultipleExpanded?: boolean;
  className?: string;
}

/** A stack of `Disclosure`s, each with an `id`, that share one open state. */
export function DisclosureGroup({ className, ...props }: DisclosureGroupProps) {
  return <AriaDisclosureGroup {...props} className={className ? `dc-disclosure-group ${className}` : "dc-disclosure-group"} />;
}
