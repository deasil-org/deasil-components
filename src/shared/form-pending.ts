import { createContext, useContext } from "react";

/** Whether the form around a component is pending. Submit buttons follow it. */
export const FormPendingContext = createContext(false);

/** Whether the form around a component is locked: pending, with `lockWhilePending` set. */
export const FormLockContext = createContext(false);

/** True while the enclosing form is locked. Fields become read-only, or disabled where they can't be read-only. */
export function useFormLock(): boolean {
  return useContext(FormLockContext);
}
