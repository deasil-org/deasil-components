import { useEffect, useState, type RefObject } from "react";

export interface FormFieldError {
  /** The id of the field's control, or of its group, for `FormMessage`'s `errors`. */
  fieldId: string;
  message: string;
}

const same = (a: FormFieldError[], b: FormFieldError[]) =>
  a.length === b.length && a.every((error, index) => error.fieldId === b[index]!.fieldId && error.message === b[index]!.message);

/** The control that an error element describes, found through `aria-describedby`. */
function controlOf(form: HTMLElement, errorId: string): Element | undefined {
  return [...form.querySelectorAll("[aria-describedby]")].find((element) =>
    element.getAttribute("aria-describedby")?.split(/\s+/).includes(errorId),
  );
}

/**
 * The errors of a form for a `FormMessage`, once a submit has failed. Each is
 * the message a field shows, with the id of its control, so the message can
 * link to it. The list follows the form after that: fixing a field removes
 * its entry. A submit that passes the browser's checks empties it, and then
 * lists the errors the form shows once they arrive: a server's
 * `validationErrors` come back after the submit, and the list reads again
 * when they render. Before any submit it is empty, so nothing is listed while
 * someone is still typing. Pass the ref of the `Form`.
 */
export function useErrorSummary(form: RefObject<HTMLFormElement | null>) {
  const [errors, setErrors] = useState<FormFieldError[]>([]);
  useEffect(() => {
    const element = form.current;
    if (!element) return;
    let attempted = false;
    let scheduled = false;
    const read = () => {
      scheduled = false;
      if (!attempted) return;
      const found: FormFieldError[] = [];
      for (const error of element.querySelectorAll<HTMLElement>("[data-dc-field-error]")) {
        const control = error.id ? controlOf(element, error.id) : undefined;
        if (control?.id) found.push({ fieldId: control.id, message: error.textContent ?? "" });
      }
      setErrors((was) => (same(was, found) ? was : found));
    };
    // `invalid` does not bubble, so listen on the way down. Every control
    // reports in one go; one read after they have all rendered covers them.
    const onInvalid = () => {
      attempted = true;
      if (scheduled) return;
      scheduled = true;
      setTimeout(read, 0);
    };
    // `submit` only fires once the browser's checks pass. The browser's own
    // errors are gone, so the list restarts empty; what the form shows next,
    // a server's validationErrors, is read as it renders, because a submit has
    // now been made.
    const onSubmit = () => {
      attempted = true;
      setErrors((was) => (was.length === 0 ? was : []));
    };
    const observer = new MutationObserver(read);
    observer.observe(element, { childList: true, subtree: true, characterData: true });
    element.addEventListener("invalid", onInvalid, true);
    element.addEventListener("submit", onSubmit);
    return () => {
      observer.disconnect();
      element.removeEventListener("invalid", onInvalid, true);
      element.removeEventListener("submit", onSubmit);
    };
  }, [form]);
  return { errors };
}
