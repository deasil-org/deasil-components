import { X } from "lucide-react";
import { type ReactNode, useContext } from "react";
import { Dialog as AriaDialog, DialogContext, Heading } from "react-aria-components";
import { Button } from "../button/button.tsx";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import "./dialog.css";

export interface DialogProps {
  /** Names the dialog, and is its visible heading unless `hideTitle` is set. */
  title: string;
  /** Names the dialog for assistive technology without drawing the heading. */
  hideTitle?: boolean;
  /** Draws a close button, labelled in the active language, beside the title. */
  showClose?: boolean;
  /** `"alertdialog"` for a question that needs an answer before anything else. */
  role?: "dialog" | "alertdialog";
  /** The id of the element that describes the dialog, for an alert's message. */
  "aria-describedby"?: string;
  className?: string;
  /** A function receives `close`. */
  children: ReactNode | ((options: { close: () => void }) => ReactNode);
}

/**
 * The content of a modal, drawer or popover: a titled region that React Aria
 * labels, focuses and closes. It takes no label from outside. A dialog opened
 * from inside another overlay, such as a sheet that names its own dialog,
 * would otherwise inherit that overlay's name, so this clears it for itself
 * and for everything inside. Only the id a trigger gives its dialog (what the
 * trigger's aria-controls points at) is kept.
 */
export function Dialog({ title, hideTitle, showClose, className, children, ...props }: DialogProps) {
  const t = useStrings();
  const inherited = useContext(DialogContext) as { id?: string } | null;
  return (
    <DialogContext.Provider value={null}>
      <AriaDialog
        {...props}
        id={inherited?.id}
        aria-label={hideTitle ? title : undefined}
        className={className ? `dc-dialog ${className}` : "dc-dialog"}
      >
        {(options) => (
          <>
            {hideTitle && !showClose ? null : (
              <div className="dc-dialog-header">
                {hideTitle ? (
                  <span />
                ) : (
                  <Heading slot="title" className="dc-dialog-title">
                    {title}
                  </Heading>
                )}
                {showClose ? (
                  <Button
                    slot="close"
                    variant="plain"
                    tone="neutral"
                    size="sm"
                    className="dc-dialog-close"
                    aria-label={t("close")}
                  >
                    <Icon icon={X} size="md" />
                  </Button>
                ) : null}
              </div>
            )}
            {typeof children === "function" ? children(options) : children}
          </>
        )}
      </AriaDialog>
    </DialogContext.Provider>
  );
}
