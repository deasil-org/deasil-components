import { useContext, type ReactNode, type Ref } from "react";
import {
  Button as AriaButton,
  Link as AriaLink,
  type ButtonProps as AriaButtonProps,
  type LinkProps as AriaLinkProps,
} from "react-aria-components";
import { FormPendingContext } from "../shared/form-pending.ts";
import { Spinner } from "./spinner.tsx";
import "./button.css";

export type ButtonVariant = "solid" | "soft" | "outlined" | "plain";
export type ButtonTone = "accent" | "neutral" | "danger" | "success" | "warning";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonStyleProps {
  /** How much weight the button has. Defaults to `solid`. */
  variant?: ButtonVariant;
  /** What the button means. Defaults to `accent` when solid and `neutral` otherwise. */
  tone?: ButtonTone;
  /** Defaults to `md`. */
  size?: ButtonSize;
  /** Shows a spinner, keeps the label for screen readers and blocks presses. */
  isPending?: boolean;
  /** Replaces the spinner's accessible name, which is "Loading" in the active language. */
  loadingLabel?: string;
  children?: ReactNode;
  className?: string;
}

export interface ButtonProps
  extends ButtonStyleProps,
    Omit<AriaButtonProps, "children" | "className" | "isPending"> {
  /** The button element. */
  ref?: Ref<HTMLButtonElement>;
}

export interface LinkButtonProps
  extends ButtonStyleProps,
    Omit<AriaLinkProps, "children" | "className"> {
  /** The anchor element. */
  ref?: Ref<HTMLAnchorElement>;
}

function look({ variant = "solid", tone, size = "md", className }: ButtonStyleProps) {
  return {
    className: className ? `dc-button ${className}` : "dc-button",
    "data-variant": variant,
    "data-tone": tone ?? (variant === "solid" ? "accent" : "neutral"),
    "data-size": size,
  };
}

/** The label and, while pending, the spinner over it. */
function Content({
  isPending,
  loadingLabel,
  children,
}: Pick<ButtonStyleProps, "isPending" | "loadingLabel" | "children">) {
  return (
    <>
      <span className="dc-button-label">{children}</span>
      {isPending ? <Spinner label={loadingLabel} className="dc-button-spinner" /> : null}
    </>
  );
}

/**
 * An action. Presses come from pointer, keyboard and touch alike, and hover,
 * press and focus-visible are data attributes the stylesheet keys on, so touch
 * never leaves a button looking hovered.
 */
export function Button({
  variant,
  tone,
  size,
  isPending,
  loadingLabel,
  className,
  children,
  ...props
}: ButtonProps) {
  // A submit button inside a pending form is pending too, unless it says otherwise.
  const formPending = useContext(FormPendingContext);
  isPending ??= props.type === "submit" ? formPending : false;
  return (
    <AriaButton {...props} isPending={isPending} {...look({ variant, tone, size, className })}>
      <Content isPending={isPending} loadingLabel={loadingLabel}>
        {children}
      </Content>
    </AriaButton>
  );
}

/** A link drawn as a button, for an action that is a navigation. */
export function LinkButton({
  variant,
  tone,
  size,
  isPending,
  loadingLabel,
  className,
  children,
  isDisabled,
  ...props
}: LinkButtonProps) {
  return (
    <AriaLink
      {...props}
      isDisabled={isDisabled || isPending}
      data-pending={isPending ? "" : undefined}
      {...look({ variant, tone, size, className })}
    >
      <Content isPending={isPending} loadingLabel={loadingLabel}>
        {children}
      </Content>
    </AriaLink>
  );
}
