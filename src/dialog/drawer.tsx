import type { ReactNode } from "react";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import { Dialog } from "./dialog.tsx";
import { OverlayFrame, type OverlayStateProps } from "./overlay-frame.tsx";

export interface DrawerProps extends OverlayStateProps {
  title: string;
  hideTitle?: boolean;
  /** The side it slides in from. `start` and `end` follow the reading direction. Defaults to `end`. */
  placement?: "start" | "end" | "bottom";
  /** The side it takes at 600px and narrower, where the bottom panel suits a thumb. Defaults to `bottom`. */
  narrowPlacement?: "start" | "end" | "bottom";
  children: ReactNode | ((options: { close: () => void }) => ReactNode);
  className?: string;
}

/**
 * A panel that slides in from the side, for navigation or a form that keeps the
 * page in view. At 600px and narrower it takes `narrowPlacement`, a bottom panel unless
 * told otherwise, which is where a thumb reaches.
 */
export function Drawer({ title, hideTitle, placement = "end", narrowPlacement = "bottom", className, children, ...state }: DrawerProps) {
  const narrow = useIsNarrow();
  const side = narrow ? narrowPlacement : placement;
  return (
    <OverlayFrame
      {...state}
      overlayClass="dc-drawer-overlay"
      modalClass="dc-drawer"
      data={{ "data-placement": side }}
    >
      <Dialog title={title} hideTitle={hideTitle} showClose className={className}>
        {children}
      </Dialog>
    </OverlayFrame>
  );
}
