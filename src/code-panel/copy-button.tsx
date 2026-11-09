import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button/button.tsx";
import { useStrings } from "../i18n/index.ts";
import "./copy-button.css";

/** How long "Copied", or the error, stays before the label goes back. */
const RESET_AFTER_MS = 2000;

type State = "idle" | "copied" | "failed";

export interface CopyButtonProps extends Pick<ButtonProps, "variant" | "tone" | "size" | "className"> {
  /** The text put on the clipboard. */
  value: string;
  /** The idle label. Defaults to "Copy" in the active language. */
  label?: string;
  /** Called only once the text is on the clipboard, so a refused copy is never counted. */
  onCopied?: () => void;
}

/**
 * Copies a value and says so. The label becomes "Copied" for two seconds and a
 * polite live region announces it. If the browser refuses, or has no
 * clipboard, it says that instead and claims nothing; the text is still on
 * the page to select.
 */
export function CopyButton({
  value,
  label,
  onCopied,
  variant = "outlined",
  tone = "neutral",
  size = "sm",
  className,
}: CopyButtonProps) {
  const t = useStrings();
  const [state, setState] = useState<State>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    let next: State;
    try {
      await navigator.clipboard.writeText(value);
      next = "copied";
    } catch {
      next = "failed";
    }
    if (!mounted.current) return;
    clearTimeout(timer.current);
    setState(next);
    if (next === "copied") onCopied?.();
    timer.current = setTimeout(() => setState("idle"), RESET_AFTER_MS);
  }

  const words = state === "copied" ? t("copied") : state === "failed" ? t("copyFailed") : "";
  return (
    <span className="dc-copy">
      <Button
        variant={variant}
        tone={tone}
        size={size}
        className={className ? `dc-copy-button ${className}` : "dc-copy-button"}
        data-state={state === "idle" ? undefined : state}
        onPress={copy}
      >
        {words || label || t("copy")}
      </Button>
      <span role="status" aria-live="polite" className="dc-visually-hidden">
        {words}
      </span>
    </span>
  );
}
