import { Label } from "react-aria-components";

/** The label, the figure and the bar, shared by `Meter` and `ProgressBar`. */
export function ProgressDisplay({
  label,
  valueText,
  fill,
}: {
  label?: string;
  valueText?: string;
  /** 0 to 100; `undefined` for an indeterminate bar. */
  fill?: number;
}) {
  return (
    <>
      {label || valueText ? (
        <div className="dc-progress-head">
          {label ? <Label className="dc-progress-label">{label}</Label> : <span />}
          {valueText ? <span className="dc-progress-value">{valueText}</span> : null}
        </div>
      ) : null}
      <div className="dc-progress-track">
        <div className="dc-progress-fill" style={fill === undefined ? undefined : { width: `${fill}%` }} />
      </div>
    </>
  );
}

/** Either a visible `label` or an `aria-label`; the bar needs one of them. */
export type ProgressNaming =
  | { label: string; "aria-label"?: string }
  | { label?: undefined; "aria-label": string };
