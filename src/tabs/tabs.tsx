import { type ReactNode, useEffect, useRef } from "react";
import {
  SelectionIndicator,
  SharedElementTransition,
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  type TabListProps as AriaTabListProps,
  type TabPanelProps as AriaTabPanelProps,
  type TabProps as AriaTabProps,
  type TabsProps as AriaTabsProps,
} from "react-aria-components";
import { revealInside } from "./reveal.ts";
import "./tabs.css";

const join = (base: string, extra?: string) => (extra ? `${base} ${extra}` : base);

export interface TabsProps extends Omit<AriaTabsProps, "className" | "orientation"> {
  className?: string;
}

/**
 * Underlined tabs for switching views inside one page. React Aria supplies the
 * tabs pattern: arrow keys between tabs, Home and End, and each panel named by
 * its tab. Tabs that change the URL are links instead: use `TabLinks`.
 * Horizontal only.
 */
export function Tabs({ className, ...props }: TabsProps) {
  return (
    <SharedElementTransition>
      <AriaTabs {...props} className={join("dc-tabs", className)} />
    </SharedElementTransition>
  );
}

export interface TabListProps<T extends object> extends Omit<AriaTabListProps<T>, "className"> {
  /** Names the list of tabs. */
  "aria-label": string;
  className?: string;
}

/** The row of tabs. On a phone it scrolls sideways inside itself, with the selected tab in view. */
export function TabList<T extends object>({ className, ...props }: TabListProps<T>) {
  return <AriaTabList {...props} className={join("dc-tab-list", className)} />;
}

export interface TabProps extends Omit<AriaTabProps, "className" | "children"> {
  children: ReactNode;
  className?: string;
}

/** One tab. The selected one carries the underline, which glides to the next one that is chosen. */
export function Tab({ children, className, ...props }: TabProps) {
  return (
    <AriaTab {...props} className={join("dc-tab", className)}>
      {({ isSelected }) => (
        <>
          <TabLabel selected={isSelected}>{children}</TabLabel>
          <SelectionIndicator className="dc-tab-indicator" aria-hidden="true" />
        </>
      )}
    </AriaTab>
  );
}

/** Brings the tab into view inside its list when it becomes the selected one, and on first render. */
function TabLabel({ selected, children }: { selected: boolean; children: ReactNode }) {
  const label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const tab = label.current?.closest<HTMLElement>('[role="tab"]');
    const list = tab?.closest<HTMLElement>(".dc-tab-list");
    if (selected && tab && list) revealInside(list, tab);
  }, [selected]);
  return <span ref={label}>{children}</span>;
}

export interface TabPanelProps extends Omit<AriaTabPanelProps, "className"> {
  className?: string;
}

/** The content a tab shows. Named by its tab, and in the tab order when it holds nothing focusable. */
export function TabPanel({ className, ...props }: TabPanelProps) {
  return <AriaTabPanel {...props} className={join("dc-tab-panel", className)} />;
}
