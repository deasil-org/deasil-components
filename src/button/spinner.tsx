import { ProgressBar } from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import "./spinner.css";

/**
 * An indeterminate progress indicator, named "Loading" in the active language
 * unless a label is given. Buttons and fields share it.
 */
export function Spinner({ label, className }: { label?: string; className?: string }) {
  const t = useStrings();
  return (
    <ProgressBar
      isIndeterminate
      aria-label={label ?? t("loading")}
      className={className ? `dc-spinner ${className}` : "dc-spinner"}
    />
  );
}
