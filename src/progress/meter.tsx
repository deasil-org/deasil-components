import type { CSSProperties } from "react";
import { Meter as AriaMeter, type MeterProps as AriaMeterProps } from "react-aria-components";
import { ProgressDisplay, type ProgressNaming } from "./progress-display.tsx";
import "./progress.css";

export type MeterTone = "accent" | "success" | "warning" | "danger";

export interface MeterMark {
  /** The value on the range the mark stands at. */
  at: number;
  label: string;
  sublabel?: string;
  /** Picked out, such as the plan the usage fits. */
  current?: boolean;
}

export type MeterProps = Omit<AriaMeterProps, "children" | "className"> &
  ProgressNaming & {
    /** What the fill means. Defaults to `accent`. The label and value text must carry the meaning too. */
    tone?: MeterTone;
    /** Replaces the figure beside the label, and the value text read out. */
    valueLabel?: string;
    /** Labels along the scale. They sit outside the meter, so they are read as a list. */
    marks?: MeterMark[];
    /** `stepped` spaces the marks evenly along the bar, however far apart their values are. Needs marks. */
    scale?: "linear" | "stepped";
    className?: string;
  };

const share = (value: number, min: number, max: number) =>
  max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

// On a stepped scale the marks stand evenly along the bar and the fill runs in
// a straight line between the two marks the value lies between.
function stepped(value: number, marks: MeterMark[]) {
  const sorted = [...marks].sort((a, b) => a.at - b.at);
  const place = (index: number) => ((index + 1) / sorted.length) * 100;
  const points = [{ value: 0, place: 0 }, ...sorted.map((mark, index) => ({ value: mark.at, place: place(index) }))];
  let fill = 100;
  for (let i = 1; i < points.length; i++) {
    const [low, high] = [points[i - 1]!, points[i]!];
    if (value <= high.value) {
      const span = high.value - low.value || 1;
      fill = low.place + ((Math.max(value, low.value) - low.value) / span) * (high.place - low.place);
      break;
    }
  }
  return { fill, at: (mark: MeterMark) => place(sorted.indexOf(mark)) };
}

/**
 * A quantity within a range, such as usage against a limit. Use `ProgressBar`
 * for a task that is under way. The figure is React Aria's formatted value
 * text unless `valueLabel` gives its own words.
 */
export function Meter({ label, tone = "accent", marks, scale = "linear", className, ...props }: MeterProps) {
  const { value = 0, minValue = 0, maxValue = 100 } = props;
  const steps = scale === "stepped" && marks?.length ? stepped(value, marks) : null;
  const markAt = (mark: MeterMark) => (steps ? steps.at(mark) : share(mark.at, minValue, maxValue));
  return (
    <div className={className ? `dc-meter-wrap ${className}` : "dc-meter-wrap"}>
      <AriaMeter {...props} className="dc-progress dc-meter" data-tone={tone}>
        {({ percentage, valueText }) => (
          <ProgressDisplay label={label} valueText={valueText} fill={steps ? steps.fill : percentage} />
        )}
      </AriaMeter>
      {marks?.length ? (
        <ul className="dc-meter-marks">
          {marks.map((mark) => (
            <li
              key={mark.at}
              className="dc-meter-mark"
              data-current={mark.current ? "" : undefined}
              data-edge={markAt(mark) >= 100 ? "end" : markAt(mark) <= 0 ? "start" : undefined}
              style={{ "--mark-at": `${markAt(mark)}%` } as CSSProperties}
            >
              <span className="dc-meter-mark-label">{mark.label}</span>
              {mark.sublabel ? <span className="dc-meter-mark-sublabel">{mark.sublabel}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
