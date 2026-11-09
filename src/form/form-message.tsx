import type { MouseEvent } from "react";
import "./form.css";

export interface FormMessageProps {
  /** `danger` is announced at once, `success` politely. */
  tone: "danger" | "success";
  title: string;
  /** Each error is a link to its field, by the field's `id`. */
  errors?: { fieldId: string; message: string }[];
  className?: string;
}

const FOCUSABLE =
  "input:not([type=hidden]):not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled)";

/** Moves focus to a field by id: the control itself, or the first control inside a group. */
function focusField(id: string) {
  const element = document.getElementById(id);
  if (!element) return;
  const target = element.matches(FOCUSABLE) ? element : element.querySelector<HTMLElement>(FOCUSABLE);
  (target ?? element).focus();
}

/**
 * A summary for the whole form: what went wrong, or that it worked. It is a
 * live region, so a screen reader hears it when it appears.
 */
export function FormMessage({ tone, title, errors, className }: FormMessageProps) {
  const danger = tone === "danger";
  return (
    <div
      className={className ? `dc-form-message ${className}` : "dc-form-message"}
      data-tone={tone}
      role={danger ? "alert" : "status"}
      aria-live={danger ? "assertive" : "polite"}
    >
      <p className="dc-form-message-title">{title}</p>
      {errors?.length ? (
        <ul className="dc-form-message-list">
          {errors.map((error) => (
            <li key={error.fieldId}>
              <a
                className="dc-form-message-link"
                href={`#${error.fieldId}`}
                onClick={(event: MouseEvent) => {
                  event.preventDefault();
                  focusField(error.fieldId);
                }}
              >
                {error.message}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
