import { useEffect, useRef, useState } from "react";
import { TextField, type TextFieldProps } from "../text-field/index.ts";

export interface CodeFieldProps
  extends Pick<
    TextFieldProps,
    "name" | "label" | "description" | "necessity" | "autoFocus" | "isDisabled" | "errorMessage"
  > {
  /** Sends the form as soon as the whole code is in, typed, pasted or filled by a password manager. */
  autoSubmit?: boolean;
  /** How many digits the code has. Defaults to 6. */
  length?: number;
}

/**
 * The code from an authenticator app. It is marked as a one-time code, so a
 * password manager or the phone's keyboard can fill it, and it opens the
 * numeric keypad. It keeps only digits, so a pasted "123 456" becomes
 * "123456". Without the page's script the form's own button sends it.
 */
export function CodeField({ autoSubmit = false, length = 6, errorMessage, ...props }: CodeFieldProps) {
  const wrapper = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState("");
  useEffect(() => {
    // After the render, so the form posts the cleaned value.
    if (autoSubmit && value.length === length) {
      wrapper.current?.querySelector("input")?.form?.requestSubmit();
    }
  }, [autoSubmit, length, value]);
  return (
    <div ref={wrapper}>
      <TextField
        {...props}
        isRequired
        autoComplete="one-time-code"
        inputMode="numeric"
        minLength={length}
        value={value}
        onChange={(next) => setValue(next.replace(/\D/g, "").slice(0, length))}
        isInvalid={errorMessage ? true : undefined}
        errorMessage={errorMessage}
      />
    </div>
  );
}
