import "./skeleton.css";

export interface SkeletonProps {
  /** How many bars: a title, then a block, then lines. Defaults to 3. */
  lines?: number;
  /** The block's height as a CSS length. Defaults to `56px`. */
  height?: string;
  className?: string;
}

/**
 * Grey shapes where content is about to be, so the layout does not jump when
 * it lands. It is hidden from assistive technology; the product marks the
 * region that is loading with `aria-busy="true"` and says so in words.
 */
export function Skeleton({ lines = 3, height = "56px", className }: SkeletonProps) {
  return (
    <div className={className ? `dc-skeleton ${className}` : "dc-skeleton"} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <span
          key={index}
          className="dc-skeleton-bar"
          data-shape={index === 0 ? "title" : index === 1 ? "block" : "line"}
          style={index === 1 ? { height } : undefined}
        />
      ))}
    </div>
  );
}
