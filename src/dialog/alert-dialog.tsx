import { type ReactNode, useId, useState } from "react";
import { Button, type ButtonTone } from "../button/button.tsx";
import { useStrings } from "../i18n/index.ts";
import { TextField } from "../text-field/text-field.tsx";
import { Dialog } from "./dialog.tsx";
import { OverlayFrame, type OverlayStateProps } from "./overlay-frame.tsx";

export interface AlertDialogProps extends Omit<OverlayStateProps, "isDismissable"> {
  title: string;
  /** What is about to happen, and what it costs. */
  children: ReactNode;
  /** The confirm button's label: the action itself, such as "Delete site". */
  confirmLabel: string;
  /** Replaces "Cancel" in the active language. */
  cancelLabel?: string;
  /** Defaults to `danger`. */
  tone?: ButtonTone;
  /** Called when the person confirms. The dialog closes after it. */
  onConfirm: () => void;
  /**
   * Text to type before confirm turns on. The match is exact: upper and lower
   * case differ and spaces count, so a pasted name with a stray space does not
   * pass.
   */
  confirmText?: string;
}

/**
 * A question that needs an answer before the person goes on, and that cannot be
 * dismissed by a press outside. Focus starts on Cancel, the harmless choice, so
 * an Enter pressed by habit does not confirm. Escape cancels.
 */
export function AlertDialog({
  title,
  children,
  confirmLabel,
  cancelLabel,
  tone = "danger",
  onConfirm,
  confirmText,
  ...state
}: AlertDialogProps) {
  return (
    <OverlayFrame
      {...state}
      isDismissable={false}
      overlayClass="dc-modal-overlay"
      modalClass="dc-modal"
      data={{ "data-size": "sm" }}
    >
      <AlertBody
        title={title}
        confirmLabel={confirmLabel}
        cancelLabel={cancelLabel}
        tone={tone}
        onConfirm={onConfirm}
        confirmText={confirmText}
      >
        {children}
      </AlertBody>
    </OverlayFrame>
  );
}

type AlertBodyProps = Required<Pick<AlertDialogProps, "tone" | "onConfirm" | "title" | "confirmLabel">> &
  Pick<AlertDialogProps, "children" | "cancelLabel" | "confirmText">;

/** Inside the overlay, so what was typed starts empty each time it opens. */
function AlertBody({ title, children, confirmLabel, cancelLabel, tone, onConfirm, confirmText }: AlertBodyProps) {
  const t = useStrings();
  const messageId = useId();
  const [typed, setTyped] = useState("");
  const blocked = confirmText !== undefined && typed !== confirmText;
  return (
    <Dialog title={title} role="alertdialog" aria-describedby={messageId}>
      <div id={messageId} className="dc-dialog-message">
        {children}
      </div>
      {confirmText !== undefined ? (
        <TextField
          className="dc-dialog-confirm-field"
          label={t("confirmation")}
          description={t("typeToConfirm", { text: confirmText })}
          value={typed}
          onChange={setTyped}
          autoComplete="off"
          spellCheck="false"
        />
      ) : null}
      <div className="dc-dialog-actions">
        <Button slot="close" variant="outlined" tone="neutral" autoFocus>
          {cancelLabel ?? t("cancel")}
        </Button>
        <Button slot="close" variant="solid" tone={tone} isDisabled={blocked} onPress={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
