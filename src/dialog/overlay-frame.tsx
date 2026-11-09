import type { ReactElement, ReactNode } from "react";
import { DialogTrigger, Modal as AriaModal, ModalOverlay } from "react-aria-components";
import "../shared/overlay-layer.css";
import "./dialog.css";

export interface OverlayStateProps {
  /** The element that opens the overlay. Without one, control it with `isOpen`. */
  trigger?: ReactElement;
  isOpen?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** Whether a press outside closes it. Defaults to true. */
  isDismissable?: boolean;
}

type OverlayFrameProps = OverlayStateProps & {
  overlayClass: string;
  modalClass: string;
  /** Data attributes for the look, set on both the overlay and the panel. */
  data?: Record<string, string>;
  children: ReactNode;
};

/**
 * The modal layer behind Modal, Drawer and AlertDialog: a dimmed overlay with
 * a panel in it, opened by a trigger or controlled. React Aria traps focus,
 * hides the page from assistive technology, closes on Escape and returns focus
 * to the trigger. The overlay joins the shared layer, so one opened from
 * inside another sits above it.
 */
export function OverlayFrame({
  trigger,
  isOpen,
  defaultOpen,
  onOpenChange,
  isDismissable = true,
  overlayClass,
  modalClass,
  data,
  children,
}: OverlayFrameProps) {
  const own = trigger ? {} : { isOpen, defaultOpen, onOpenChange };
  const overlay = (
    <ModalOverlay className={`dc-overlay ${overlayClass}`} isDismissable={isDismissable} {...own} {...data}>
      <AriaModal className={modalClass} {...data}>
        {children}
      </AriaModal>
    </ModalOverlay>
  );
  if (!trigger) return overlay;
  return (
    <DialogTrigger isOpen={isOpen} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger}
      {overlay}
    </DialogTrigger>
  );
}
