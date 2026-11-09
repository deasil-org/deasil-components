import type { ReactNode } from "react";
import { Dialog } from "./dialog.tsx";
import { OverlayFrame, type OverlayStateProps } from "./overlay-frame.tsx";

export interface ModalProps extends OverlayStateProps {
  /** Names the dialog and is its heading. */
  title: string;
  /** Names the dialog for assistive technology without drawing the heading. */
  hideTitle?: boolean;
  /** The widest the dialog grows: 480, 640 or 880px. Phones fill the width. Defaults to `md`. */
  size?: "sm" | "md" | "lg";
  children: ReactNode | ((options: { close: () => void }) => ReactNode);
  className?: string;
}

/**
 * A dialog over a dimmed page. The page is inert while it is open, Escape or a
 * press outside closes it, and focus returns to the trigger. It always has a
 * close button. At 600px and narrower it fills the width and the height the
 * screen leaves after its safe areas.
 */
export function Modal({ title, hideTitle, size = "md", className, children, ...state }: ModalProps) {
  return (
    <OverlayFrame
      {...state}
      overlayClass="dc-modal-overlay"
      modalClass="dc-modal"
      data={{ "data-size": size }}
    >
      <Dialog title={title} hideTitle={hideTitle} showClose className={className}>
        {children}
      </Dialog>
    </OverlayFrame>
  );
}
