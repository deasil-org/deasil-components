import type { CSSProperties } from "react";
import {
  Label,
  Slider as AriaSlider,
  SliderOutput,
  SliderThumb,
  SliderTrack,
  useLocale,
  type SliderProps as AriaSliderProps,
} from "react-aria-components";
import "./slider.css";

/** Either a visible `label` or an `aria-label`; the slider needs one of them. */
type SliderNaming = { label: string; "aria-label"?: string } | { label?: undefined; "aria-label": string };

export type SliderProps = Omit<AriaSliderProps<number>, "children" | "className" | "style"> &
  SliderNaming & {
    /** Shows the formatted value. Defaults to `true`. It is read out either way. */
    showValue?: boolean;
    className?: string;
  };

/**
 * One value picked along a range by dragging a thumb, such as a volume. With
 * a visible label the figure sits beside the label; with only an `aria-label`
 * it follows the track. `formatOptions` takes any `Intl.NumberFormat` options,
 * and the figure is shown in the active locale.
 */
export function Slider({ label, showValue = true, className, ...props }: SliderProps) {
  const { direction } = useLocale();
  const output = showValue ? <SliderOutput className="dc-slider-output" /> : null;
  return (
    <AriaSlider {...props} className={className ? `dc-slider ${className}` : "dc-slider"}>
      {label ? (
        <div className="dc-slider-head">
          <Label className="dc-slider-label">{label}</Label>
          {output}
        </div>
      ) : null}
      <SliderTrack className="dc-slider-track">
        {({ state, orientation }) => {
          const share = `${state.getThumbPercent(0) * 100}%`;
          // React Aria places the thumb from the left by the locale's direction,
          // not the page's, so the fill starts from the same physical side.
          const fill: CSSProperties =
            orientation === "vertical"
              ? { blockSize: share }
              : { inlineSize: share, ...(direction === "rtl" ? { right: 0 } : { left: 0 }) };
          return (
            <>
              <div className="dc-slider-fill" style={fill} />
              <SliderThumb className="dc-slider-thumb" />
            </>
          );
        }}
      </SliderTrack>
      {label ? null : output}
    </AriaSlider>
  );
}
