import type { ReactElement, ReactNode } from "react";
import { Tooltip as AriaTooltip, TooltipTrigger, type TooltipProps as AriaTooltipProps } from "react-aria-components";
import "./popover.css";

export interface TooltipProps extends Pick<AriaTooltipProps, "placement" | "offset"> {
  /** A short supporting note. Plain text only. */
  content: ReactNode;
  /** The element it describes: a button, link or other focusable control with its own name. */
  children: ReactElement;
  /** Milliseconds before it shows on hover. Defaults to React Aria's, 1500. */
  delay?: number;
  /** Milliseconds before it hides after the pointer leaves. */
  closeDelay?: number;
  isDisabled?: boolean;
}

/**
 * A short note shown when the control has keyboard focus or the pointer rests
 * on it; on touch screens React Aria shows none for a plain tap. It describes
 * the control and is read after its name. It never holds the only copy of
 * anything: the control needs its own accessible name, and anything a person
 * must read goes on the page.
 */
export function Tooltip({
  content,
  children,
  placement = "top",
  offset = 6,
  delay,
  closeDelay,
  isDisabled,
}: TooltipProps) {
  return (
    <TooltipTrigger delay={delay} closeDelay={closeDelay} isDisabled={isDisabled}>
      {children}
      <AriaTooltip className="dc-tooltip" placement={placement} offset={offset}>
        {content}
      </AriaTooltip>
    </TooltipTrigger>
  );
}
