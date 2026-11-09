import type { FormEvent, ReactNode, Ref } from "react";
import { Form as AriaForm, type FormProps as AriaFormProps } from "react-aria-components";
import { FormLockContext, FormPendingContext } from "../shared/form-pending.ts";
import "./form.css";

export interface FormProps extends Omit<AriaFormProps, "className" | "children"> {
  /**
   * Where labels sit. `"side"` puts them beside their fields, only at 960px and
   * up; below that they are always above.
   */
  labelPlacement?: "top" | "side";
  /**
   * The form is being sent. It is marked busy, its submit buttons are pending,
   * and a second submit is ignored.
   */
  isPending?: boolean;
  /**
   * Locks the form's fields while it is pending: they become read-only, so they keep focus and
   * their place for a screen reader. Select has no read-only state and is disabled instead.
   * Buttons other than the submit stay pressable. Otherwise the fields stay editable.
   */
  lockWhilePending?: boolean;
  className?: string;
  children?: ReactNode;
  ref?: Ref<HTMLFormElement>;
}

/**
 * A form that checks its fields with React Aria's validation. By default errors
 * appear when a field loses focus or the form is submitted, never while a first
 * value is still being typed, and a failed submit moves focus to the first
 * invalid field. `validationErrors` puts a server's errors on their fields by
 * `name`.
 */
export function Form({
  labelPlacement = "top",
  isPending = false,
  lockWhilePending = false,
  validationBehavior = "native",
  onSubmit,
  className,
  children,
  ...props
}: FormProps) {
  return (
    <AriaForm
      {...props}
      validationBehavior={validationBehavior}
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        if (isPending) {
          event.preventDefault();
          return;
        }
        onSubmit?.(event);
      }}
      className={className ? `dc-form ${className}` : "dc-form"}
      data-label-placement={labelPlacement}
      data-pending={isPending ? "" : undefined}
      aria-busy={isPending ? "true" : undefined}
    >
      <FormPendingContext.Provider value={isPending}>
        <FormLockContext.Provider value={isPending && lockWhilePending}>{children}</FormLockContext.Provider>
      </FormPendingContext.Provider>
    </AriaForm>
  );
}
