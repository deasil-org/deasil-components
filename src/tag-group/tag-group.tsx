import { Check, X } from "lucide-react";
import { useId, type ReactNode } from "react";
import {
  Button as AriaButton,
  Label,
  Tag as AriaTag,
  TagGroup as AriaTagGroup,
  TagList,
  type TagGroupProps as AriaTagGroupProps,
  type TagProps as AriaTagProps,
} from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import { textOf } from "../shared/text-of.ts";
import { Icon } from "../icons/index.ts";
import "./tag-group.css";

export interface TagGroupProps extends Omit<AriaTagGroupProps, "children" | "className"> {
  /** Names the group. Shown above the tags unless `hideLabel` is set. */
  label: string;
  /** Keeps the label for assistive technology and takes it off the screen. */
  hideLabel?: boolean;
  /** Shown when the group has no tags. */
  emptyState?: ReactNode;
  /** The `Tag`s, written out or mapped from data. */
  children?: ReactNode;
  className?: string;
}

export interface TagProps extends Omit<AriaTagProps, "children" | "className"> {
  children: ReactNode;
  className?: string;
}

/**
 * A row of tags: filters in force, or choices. With `onRemove` each tag carries
 * a remove button, and Backspace or Delete removes the focused tag. With
 * `selectionMode` the tags can be chosen, and a chosen tag shows a check as
 * well as its colour.
 */
export function TagGroup({ label, hideLabel, emptyState, children, className, ...props }: TagGroupProps) {
  return (
    <AriaTagGroup {...props} className={className ? `dc-tag-group ${className}` : "dc-tag-group"}>
      <Label className={hideLabel ? "dc-visually-hidden" : "dc-tag-group-label"}>{label}</Label>
      <TagList className="dc-tag-list" renderEmptyState={emptyState ? () => emptyState : undefined}>
        {children}
      </TagList>
    </AriaTagGroup>
  );
}

/** One tag in a `TagGroup`. The text is read from the children; give `textValue` to name it otherwise. */
export function Tag({ children, className, textValue, ...props }: TagProps) {
  const t = useStrings();
  const removeId = useId();
  const text = textValue ?? textOf(children);
  return (
    <AriaTag {...props} textValue={text} className={className ? `dc-tag ${className}` : "dc-tag"}>
      {({ allowsRemoving, isSelected }) => (
        <>
          {isSelected ? <Icon icon={Check} size="sm" className="dc-tag-check" /> : null}
          <span className="dc-tag-text">{children}</span>
          {allowsRemoving ? (
            <AriaButton
              slot="remove"
              id={removeId}
              className="dc-tag-remove"
              aria-label={t("removeFilter", { filter: text ?? "" })}
              // React Aria names the button from itself and the tag; naming it from
              // itself alone gives the sentence the strings table writes.
              aria-labelledby={removeId}
            >
              <Icon icon={X} size="sm" />
            </AriaButton>
          ) : null}
        </>
      )}
    </AriaTag>
  );
}
