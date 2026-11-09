import type { ReactNode } from "react";
import "./badge.css";

export type BadgeVariant = "solid" | "soft";
export type BadgeTone = "accent" | "neutral" | "danger" | "success" | "warning";

export interface BadgeProps {
  /** `soft` is the tone's tint; `solid` is its full colour. Defaults to `soft`. */
  variant?: BadgeVariant;
  /** Defaults to `neutral`. The text must carry the meaning, never the tone alone. */
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

/**
 * A short label beside a name: a kind, a plan, a count. It is plain text with
 * no role and does nothing when pressed. The colour is decoration; what it
 * means has to be in the words.
 */
export function Badge({ variant = "soft", tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={className ? `dc-badge ${className}` : "dc-badge"}
      data-variant={variant}
      data-tone={tone}
    >
      {children}
    </span>
  );
}
