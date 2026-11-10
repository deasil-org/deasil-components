import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "../button/button.tsx";
import { useStrings } from "../i18n/index.ts";
import "./copy-button.css";

/** How long "Copied" stays before the label goes back. */
const COPIED_FOR_MS = 2000;
/** How long the error stays: longer, because it is something to act on and read. */
const FAILED_FOR_MS = 5000;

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
 * polite status region announces it. If the browser refuses, or has no
 * clipboard, it says "Could not copy" for five seconds and claims nothing; an
 * alert region announces that at once, and the text is still on the page to
 * select. The two regions are separate elements that are always in the page,
 * so a screen reader hears each change reliably.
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
    timer.current = setTimeout(() => setState("idle"), next === "failed" ? FAILED_FOR_MS : COPIED_FOR_MS);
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
        {state === "copied" ? words : ""}
      </span>
      <span role="alert" className="dc-visually-hidden">
        {state === "failed" ? words : ""}
      </span>
    </span>
  );
}
