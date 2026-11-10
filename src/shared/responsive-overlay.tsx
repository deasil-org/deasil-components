import { type ReactNode, type RefObject, useContext, useLayoutEffect, useRef } from "react";
import {
  ComboBoxStateContext,
  Dialog,
  DialogContext,
  Modal,
  ModalOverlay,
  Popover,
  PopoverContext,
  type PopoverProps,
  SelectStateContext,
  useSlottedContext,
} from "react-aria-components";
import "./overlay-layer.css";
import "./responsive-overlay.css";
import { useIsNarrow } from "./use-is-narrow.ts";

export type ResponsiveOverlayProps = Omit<PopoverProps, "children"> & {
  children: ReactNode;
  /** Names the overlay for assistive technology. On a phone it labels the sheet's dialog. */
  label: string;
  /**
   * Set when `children` already render their own `Dialog`, as a date range
   * picker does. The sheet then adds no dialog of its own; the caller's
   * `Dialog` is named with `label` unless it sets its own `aria-label`.
   * The label reaches every Dialog below, so a Dialog that sits deeper (an
   * alert opened from the content) must name itself; this library's Dialog
   * does, and clears the inherited name.
   * Leave it unset when `children` are a list, a menu or other content: on a
   * phone they are wrapped in a dialog labelled with `label`.
   */
  hasDialog?: boolean;
  /**
   * Set by Select and ComboBox. They read their options by rendering their
   * children a second time, out of sight, before any open state exists. The
   * sheet must stay shut in that reading; left to itself it would take the
   * open state of whatever overlay encloses the field, and draw a second copy
   * of the options.
   */
  isCollectionField?: boolean;
  /**
   * The element that opened the sheet, which takes focus the moment the sheet
   * closes. Defaults to the trigger React Aria's field or trigger provides.
   * A ComboBox, whose phone trigger is its own button, passes that button.
   */
  returnFocusRef?: RefObject<HTMLElement | null>;
};

/**
 * A popover beside its trigger on wide screens, and a bottom sheet on phones.
 * Render it inside the trigger that owns it (Select, ComboBox, MenuTrigger,
 * DialogTrigger); the sheet shares that trigger's open state, so it closes on
 * Escape and on a press outside it, and focus returns to the trigger.
 * Popover props pass through on wide screens; the sheet takes only the open
 * state. The server and the first render draw the popover, so the sheet
 * appears only after mount. The sheet shares the one overlay layer
 * (overlay-layer.css), so a sheet opened from a modal or drawer is later in
 * the document, and above it.
 */
export function ResponsiveOverlay({
  children,
  label,
  hasDialog = false,
  isCollectionField = false,
  returnFocusRef,
  ...popoverProps
}: ResponsiveOverlayProps) {
  const narrow = useIsNarrow();
  // Both hooks run on every render, so the hook order never depends on which field is above.
  const selectState = useContext(SelectStateContext);
  const comboBoxState = useContext(ComboBoxStateContext);
  const fieldState = selectState ?? comboBoxState;
  const provided = useSlottedContext(PopoverContext) as { triggerRef?: RefObject<Element | null> } | null;
  const triggerRef = returnFocusRef ?? provided?.triggerRef;

  // On a wide screen the field's popover has the same race the sheet has (see
  // ReturnFocus). The popover's children are rendered a second time to read the
  // field's options, so the return can't live inside them: it watches the
  // field's open state here instead, and acts in the commit that closes it.
  const fieldOpen = fieldState?.isOpen ?? false;
  const wasOpen = useRef(false);
  useLayoutEffect(() => {
    if (wasOpen.current && !fieldOpen && !narrow) returnFocusIfLost(triggerRef, ".dc-popover");
    wasOpen.current = fieldOpen;
  }, [fieldOpen, narrow, triggerRef]);

  if (!narrow) {
    const { className, ...rest } = popoverProps;
    return (
      <Popover
        aria-label={label}
        {...rest}
        className={typeof className === "string" ? `dc-popover ${className}` : "dc-popover"}
      >
        {hasDialog ? labelChildDialog(children, label) : children}
      </Popover>
    );
  }

  if (isCollectionField && !fieldState) return <CollectionCarrier>{children}</CollectionCarrier>;

  return (
    <>
      <CollectionCarrier>{children}</CollectionCarrier>
      <ModalOverlay
        className="dc-overlay dc-sheet-overlay"
        isDismissable
        isOpen={popoverProps.isOpen}
        onOpenChange={popoverProps.onOpenChange}
      >
        <Modal className="dc-sheet">
          <ReturnFocus triggerRef={triggerRef} />
          <div className="dc-sheet-handle" aria-hidden="true" />
          {hasDialog ? (
            labelChildDialog(children, label)
          ) : (
            <Dialog className="dc-sheet-dialog" aria-label={label}>
              {children}
            </Dialog>
          )}
        </Modal>
      </ModalOverlay>
    </>
  );
}

/**
 * Puts focus back on the sheet's trigger the moment the sheet leaves, not a
 * frame later as React Aria's own focus restore does. An enclosing dialog
 * runs a timer for its first half second that takes focus when it finds it on
 * the body; a sheet closed in that window would otherwise lose focus to it
 * between the two. With focus already on the trigger the timer leaves it be.
 * Only acts when focus is inside the sheet or lost to the body, so a press on
 * some other control keeps its focus.
 */
function ReturnFocus({ triggerRef }: { triggerRef?: RefObject<Element | null> }) {
  useLayoutEffect(() => () => returnFocusIfLost(triggerRef, ".dc-sheet"), [triggerRef]);
  return null;
}

/** Focuses the trigger if focus is on the body or still inside the closing overlay (`within`). */
function returnFocusIfLost(triggerRef: RefObject<Element | null> | undefined, within: string) {
  const trigger = triggerRef?.current;
  const active = document.activeElement;
  const lost = !active || active === document.body || active.closest(within) !== null;
  if (lost && trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
}

/**
 * Keeps a collection component's options known while the sheet is closed.
 * Select and ComboBox read their options from what their overlay renders, and
 * only a Popover passes its children on in that reading; a sheet renders
 * nothing until it opens, so a closed phone-width Select would have no options
 * and could not show its value. A closed Popover renders nothing visible, and
 * is read as the children, so this adds no element.
 */
function CollectionCarrier({ children }: { children: ReactNode }) {
  return <Popover isOpen={false}>{children}</Popover>;
}

/** Names the children's own Dialog with `label`, unless that Dialog sets its own aria-label. */
function labelChildDialog(children: ReactNode, label: string) {
  return <DialogContext.Provider value={{ "aria-label": label }}>{children}</DialogContext.Provider>;
}
