import { ProgressBar as AriaProgressBar, type ProgressBarProps as AriaProgressBarProps } from "react-aria-components";
import { ProgressDisplay, type ProgressNaming } from "./progress-display.tsx";
import "./progress.css";

export type ProgressBarProps = Omit<AriaProgressBarProps, "children" | "className"> &
  ProgressNaming & {
    /** Hides the figure beside the label. */
    hideValue?: boolean;
    className?: string;
  };

/**
 * Progress of a task: a determinate bar with a value, or an indeterminate one
 * for work of unknown length. Use `Meter` for a quantity in a range, such as
 * usage against a limit. The figure is React Aria's formatted value text.
 */
export function ProgressBar({ label, hideValue, className, ...props }: ProgressBarProps) {
  return (
    <AriaProgressBar
      {...props}
      className={className ? `dc-progress dc-progress-bar ${className}` : "dc-progress dc-progress-bar"}
      data-tone="accent"
      data-indeterminate={props.isIndeterminate ? "" : undefined}
    >
      {({ percentage, valueText, isIndeterminate }) => (
        <ProgressDisplay
          label={label}
          valueText={isIndeterminate || hideValue ? undefined : valueText}
          fill={isIndeterminate ? undefined : percentage}
        />
      )}
    </AriaProgressBar>
  );
}
