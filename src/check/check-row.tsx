import type { ReactNode } from "react";

/** Joins the ids that describe a control, leaving out the ones that are not shown. */
export function describedBy(...ids: (string | false | null | undefined)[]) {
  const joined = ids.filter((id): id is string => typeof id === "string" && id !== "").join(" ");
  return joined || undefined;
}

/** Help text lined up under a checkbox, radio or switch label. */
export function CheckDescription({
  id,
  children,
  wide,
}: {
  id: string;
  children?: ReactNode;
  /** Lined up past a switch's wider track. */
  wide?: boolean;
}) {
  if (!children) return null;
  return (
    <p id={id} className="dc-check-description" data-wide={wide ? "" : undefined}>
      {children}
    </p>
  );
}
