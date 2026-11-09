import type { LucideIcon } from "lucide-react";
import "./icon.css";

export type IconSize = "sm" | "md" | "lg";

const PIXELS: Record<IconSize, number> = { sm: 16, md: 20, lg: 24 };

export interface IconProps {
  /** An icon component from `lucide-react`. */
  icon: LucideIcon;
  size?: IconSize;
  /** Names the icon for assistive technology. Without one the icon is decorative and hidden. */
  label?: string;
  className?: string;
}

/** Draws an icon at a control size in the current text colour. */
export function Icon({ icon: Glyph, size = "md", label, className }: IconProps) {
  return (
    <Glyph
      className={className ? `dc-icon ${className}` : "dc-icon"}
      data-size={size}
      size={PIXELS[size]}
      strokeWidth={1.75}
      color="currentColor"
      focusable="false"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    />
  );
}
