import { useContext, type ReactNode, type Ref } from "react";
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  ToggleGroupStateContext,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
  type ToggleButtonProps as AriaToggleButtonProps,
} from "react-aria-components";
import type { ButtonSize, ButtonTone, ButtonVariant } from "./button.tsx";
import "./button.css";
import "./toggle-button.css";

export interface ToggleButtonProps extends Omit<AriaToggleButtonProps, "children" | "className"> {
  /** Defaults to `outlined`. Ignored inside a ToggleButtonGroup, which draws its own. */
  variant?: ButtonVariant;
  /** Defaults to `neutral`. The chosen state is drawn in the solid colours of the tone. */
  tone?: ButtonTone;
  /** Defaults to `md`. */
  size?: ButtonSize;
  children?: ReactNode;
  className?: string;
  /** The button element. */
  ref?: Ref<HTMLButtonElement>;
}

/** A button that stays pressed: bold, a filter, a view. */
export function ToggleButton({
  variant = "outlined",
  tone = "neutral",
  size = "md",
  className,
  children,
  ...props
}: ToggleButtonProps) {
  const inGroup = useContext(ToggleGroupStateContext) !== null;
  const base = inGroup ? "dc-toggle-button" : "dc-button dc-toggle-button";
  const classes = className ? `${base} ${className}` : base;
  return (
    <AriaToggleButton
      {...props}
      className={classes}
      {...(inGroup
        ? { "data-grouped": "" }
        : { "data-variant": variant, "data-tone": tone, "data-size": size })}
    >
      {children}
    </AriaToggleButton>
  );
}

export interface ToggleButtonGroupProps
  extends Omit<AriaToggleButtonGroupProps, "children" | "className" | "selectionMode"> {
  /** The size of every item. Defaults to `md`. */
  size?: ButtonSize;
  children?: ReactNode;
  className?: string;
}

/**
 * A pill of a few options with one always chosen, such as a currency or
 * monthly against yearly. A single-selection group, exposed as a radio group:
 * the arrow keys move the choice and pressing the chosen option again keeps it.
 */
export function ToggleButtonGroup({
  size = "md",
  className,
  children,
  disallowEmptySelection = true,
  ...props
}: ToggleButtonGroupProps) {
  return (
    <AriaToggleButtonGroup
      {...props}
      selectionMode="single"
      disallowEmptySelection={disallowEmptySelection}
      className={className ? `dc-toggle-group ${className}` : "dc-toggle-group"}
      data-size={size}
    >
      {children}
    </AriaToggleButtonGroup>
  );
}
