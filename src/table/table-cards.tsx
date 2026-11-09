import { ArrowDown, ArrowUp } from "lucide-react";
import { isValidElement } from "react";
import type { Key, Selection } from "react-aria-components";
import { ToggleButton } from "../button/index.ts";
import { Checkbox } from "../check/index.ts";
import { useStrings } from "../i18n/use-strings.ts";
import { Icon } from "../icons/index.ts";
import { Select } from "../select/index.ts";
import type { TableColumn, TableProps, TableSort } from "./table.tsx";

interface TableCardsProps<T>
  extends Pick<TableProps<T>, "columns" | "rows" | "rowKey" | "cell" | "rowLabel" | "sort" | "onSortChange"> {
  captionId: string;
  selectionMode: NonNullable<TableProps<T>["selectionMode"]>;
  selection: Selection;
  onSelectionChange: (keys: Selection) => void;
  emptyState: () => React.ReactNode;
}

/** Every key of `keys` when it stands for all of `all`. */
function expand(keys: Selection, all: string[]): Set<Key> {
  return keys === "all" ? new Set(all) : new Set(keys);
}

/** The text a node shows, read from strings, numbers and the children of elements. */
function textOf(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: React.ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

/** The row name for its checkbox: `rowLabel`, else the first cell text, else its 1-based position. */
function nameOf<T>(
  row: T,
  position: number,
  { rowLabel, columns, cell }: Pick<TableProps<T>, "rowLabel" | "columns" | "cell">,
): string {
  if (rowLabel) return rowLabel(row);
  const text = columns[0] ? textOf(cell(row, columns[0].id)).trim() : "";
  return text || String(position);
}

/**
 * The phone layout of a table: each row a list item holding a definition list,
 * the column's label as the term and the cell as its definition. Above the list
 * are select all and a small sort control, so neither is lost with the header.
 */
export function TableCards<T>({
  captionId,
  columns,
  rows,
  rowKey,
  cell,
  rowLabel,
  sort,
  onSortChange,
  selectionMode,
  selection,
  onSelectionChange,
  emptyState,
}: TableCardsProps<T>) {
  const t = useStrings();
  const keys = rows.map(rowKey);
  const chosen = expand(selection, keys);
  const sortable: TableColumn[] = columns.filter((column) => column.sortable);
  const allChosen = keys.length > 0 && keys.every((key) => chosen.has(key));

  const toggle = (key: string, isSelected: boolean) => {
    if (selectionMode === "single") return onSelectionChange(new Set(isSelected ? [key] : []));
    const next = new Set(chosen);
    if (isSelected) next.add(key);
    else next.delete(key);
    onSelectionChange(next);
  };

  const sortBy = (column: string, direction: TableSort["direction"]) => onSortChange?.({ column, direction });

  return (
    <>
      {selectionMode === "multiple" || sortable.length > 0 ? (
        <div className="dc-table-controls">
          {selectionMode === "multiple" ? (
            <Checkbox
              isSelected={allChosen}
              isIndeterminate={!allChosen && chosen.size > 0}
              onChange={(isSelected) => onSelectionChange(isSelected ? "all" : new Set())}
            >
              {t("selectAll")}
            </Checkbox>
          ) : null}
          {sortable.length > 0 ? (
            <div className="dc-table-sort">
              <Select
                label={t("sortBy")}
                items={sortable.map((column) => ({ id: column.id, label: column.label }))}
                selectedKey={sort?.column ?? null}
                onSelectionChange={(key) => {
                  if (key !== null) sortBy(String(key), sort?.direction ?? "ascending");
                }}
              />
              <ToggleButton
                aria-label={t("sortDescending")}
                isDisabled={!sort}
                isSelected={sort?.direction === "descending"}
                onChange={(isSelected) => sort && sortBy(sort.column, isSelected ? "descending" : "ascending")}
              >
                <Icon icon={sort?.direction === "descending" ? ArrowDown : ArrowUp} />
              </ToggleButton>
            </div>
          ) : null}
        </div>
      ) : null}
      {rows.length === 0 ? (
        emptyState()
      ) : (
        <ul className="dc-table-cards" role="list" aria-labelledby={captionId}>
          {rows.map((row, index) => {
            const key = keys[index];
            return (
              <li key={key} className="dc-table-card" data-selected={chosen.has(key) || undefined}>
                {selectionMode !== "none" ? (
                  <Checkbox
                    aria-label={t("selectRow", { row: nameOf(row, index + 1, { rowLabel, columns, cell }) })}
                    isSelected={chosen.has(key)}
                    onChange={(isSelected) => toggle(key, isSelected)}
                  >
                    {null}
                  </Checkbox>
                ) : null}
                <dl className="dc-table-card-fields">
                  {columns.map((column) => (
                    <div key={column.id} className="dc-table-card-field">
                      <dt>{column.label}</dt>
                      <dd data-numeric={column.numeric || undefined}>{cell(row, column.id)}</dd>
                    </div>
                  ))}
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
