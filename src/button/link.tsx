import { Link as AriaLink, type LinkProps as AriaLinkProps } from "react-aria-components";
import "./link.css";

export type LinkTone = "accent" | "neutral";

export interface LinkProps extends Omit<AriaLinkProps, "className"> {
  /** `accent` stands out in running text; `neutral` takes the text colour. Defaults to `accent`. */
  tone?: LinkTone;
  className?: string;
}

/** An inline text link. For a link drawn as a button, use LinkButton. */
export function Link({ tone = "accent", className, ...props }: LinkProps) {
  return (
    <AriaLink
      {...props}
      className={className ? `dc-link ${className}` : "dc-link"}
      data-tone={tone === "neutral" ? "neutral" : "accent"}
    />
  );
}
