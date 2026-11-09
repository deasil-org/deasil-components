import type { ReactElement, ReactNode } from "react";
import { DialogTrigger, Popover as AriaPopover, type PopoverProps as AriaPopoverProps } from "react-aria-components";
import "../shared/overlay-layer.css";
import "../shared/responsive-overlay.css";
import { Dialog } from "./dialog.tsx";
import "./popover.css";

export interface PopoverProps extends Pick<AriaPopoverProps, "placement" | "offset"> {
  /** Names the popover for assistive technology. */
  label: string;
  /** The button that opens it. */
  trigger: ReactElement;
  /** Rich content: text, links, fields and buttons. */
  children: ReactNode | ((options: { close: () => void }) => ReactNode);
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  className?: string;
}

/**
 * A panel of rich content beside its trigger. It is not modal: the page stays
 * usable and is not hidden from assistive technology. Escape closes it and
 * focus returns to the trigger. Use `Menu` for a list of actions and
 * `Tooltip` for a short hint.
 */
export function Popover({
  label,
  trigger,
  children,
  placement = "bottom",
  offset = 8,
  isOpen,
  defaultOpen,
  onOpenChange,
  className,
}: PopoverProps) {
  return (
    <DialogTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger}
      <AriaPopover
        isNonModal
        placement={placement}
        offset={offset}
        className={className ? `dc-popover dc-popover-rich ${className}` : "dc-popover dc-popover-rich"}
      >
        <Dialog title={label} hideTitle>
          {children}
        </Dialog>
      </AriaPopover>
    </DialogTrigger>
  );
}
