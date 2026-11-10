import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Button } from "../button/index.ts";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { TextField, type TextFieldProps } from "../text-field/index.ts";

/** Stands in for a request to a server. */
export const wait = (milliseconds: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });

/** The layout every scenario shares: one narrow column. */
export const column = { maxWidth: "32rem", display: "grid", gap: "var(--dc-space-5)" } as const;

/**
 * Tracks a submit that takes a moment. `run` marks the form pending, waits
 * `delay` milliseconds as a server would, and then clears it.
 */
export function useSubmission(delay: number) {
  const [pending, setPending] = useState(false);
  async function run() {
    setPending(true);
    await wait(delay);
    setPending(false);
  }
  return { pending, run };
}

export interface Summary {
  title: string;
  tone: "danger" | "success";
}

/**
 * A rough, illustrative strength hint: length and the kinds of character used.
 * It is sample content for the scenarios, not a security rule.
 */
export function passwordStrength(password: string): "Weak" | "Fair" | "Strong" {
  if (password.length < 8) return "Weak";
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((kind) => kind.test(password)).length;
  return password.length >= 12 && kinds >= 3 ? "Strong" : "Fair";
}

export interface PasswordFieldProps extends Omit<TextFieldProps, "type" | "suffix" | "multiline"> {
  /** Shows a strength hint under the field, announced politely when it changes. */
  showStrength?: boolean;
}

/**
 * A password field with a button that shows or hides the text. The library has
 * no such field, so a scenario builds one from TextField and a Button.
 */
export function PasswordField({ showStrength, description, ...props }: PasswordFieldProps) {
  const t = useStrings();
  const [shown, setShown] = useState(false);
  const [typed, setTyped] = useState(props.defaultValue ?? "");
  const current = props.value ?? typed;
  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      onChange={(next) => {
        setTyped(next);
        props.onChange?.(next);
      }}
      description={
        showStrength ? (
          <>
            {description ? <span>{description} </span> : null}
            <span aria-live="polite">
              {current === "" ? "Use at least 8 characters." : `Strength: ${passwordStrength(current)}`}
            </span>
          </>
        ) : (
          description
        )
      }
      suffix={
        <Button
          variant="plain"
          tone="neutral"
          size="sm"
          aria-label={shown ? t("hidePassword") : t("showPassword")}
          onPress={() => setShown((was) => !was)}
        >
          <Icon icon={shown ? EyeOff : Eye} size="md" />
        </Button>
      }
    />
  );
}
