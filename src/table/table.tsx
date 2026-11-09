import { ArrowDown, ArrowUp } from "lucide-react";
import { useId, useState } from "react";
import {
  Cell,
  Collection,
  Column,
  Row,
  Table as AriaTable,
  TableBody,
  TableHeader,
  type Key,
  type Selection,
} from "react-aria-components";
import { Checkbox } from "../check/index.ts";
import { useStrings } from "../i18n/use-strings.ts";
import { Icon } from "../icons/index.ts";
import { useIsNarrow } from "../shared/use-is-narrow.ts";
import { TableCards } from "./table-cards.tsx";
import "./table.css";

export interface TableColumn {
  id: string;
  /** The column's name: its header, and the term for its value on a card. */
  label: string;
  /** Right-aligns the column and sets its figures in tabular numerals. */
  numeric?: boolean;
  sortable?: boolean;
}

export interface TableSort {
  column: string;
  direction: "ascending" | "descending";
}

export interface TableProps<T> {
  /** Names the table. Shown above it unless `captionHidden`. */
  caption: string;
  /** Keep the caption for assistive technology only, under a heading that already says it. */
  captionHidden?: boolean;
  columns: TableColumn[];
  rows: T[];
  rowKey: (row: T) => string;
  cell: (row: T, column: string) => React.ReactNode;
  sort?: TableSort;
  onSortChange?: (sort: TableSort) => void;
  /** Adds a checkbox to every row, to choose one row or several. */
  selectionMode?: "none" | "single" | "multiple";
  selectedKeys?: Selection;
  defaultSelectedKeys?: Selection;
  onSelectionChange?: (keys: Selection) => void;
  /** Names a row for its checkbox on a card. Defaults to the row's first value when that is text. */
  rowLabel?: (row: T) => string;
  /** Keeps the header in view while the rows scroll. Give the table a `max-block-size` for it to take effect. Defaults to true. */
  stickyHeader?: boolean;
  /**
   * What a phone-width screen does with a wide table. `scroll` keeps the table
   * and scrolls it sideways inside its own box, with the first column fixed.
   * `cards` shows each row as a labelled list. Defaults to `scroll`.
   */
  narrowLayout?: "scroll" | "cards";
  /** Added to the box that holds the table, where a `max-block-size` goes. */
  className?: string;
}

/**
 * A data table on React Aria's grid: keyboard navigation between cells, sortable
 * headers that announce their order, row selection, and the first column as
 * each row's header. On a phone it scrolls inside its own focusable box with
 * the first column fixed, or becomes a list of cards.
 */
export function Table<T>({
  caption,
  captionHidden = false,
  columns,
  rows,
  rowKey,
  cell,
  sort,
  onSortChange,
  selectionMode = "none",
  selectedKeys,
  defaultSelectedKeys,
  onSelectionChange,
  rowLabel,
  stickyHeader = true,
  narrowLayout = "scroll",
  className,
}: TableProps<T>) {
  const t = useStrings();
  const captionId = useId();
  // On the server and while hydrating this is false, so the table renders first.
  const narrow = useIsNarrow();
  const cards = narrow && narrowLayout === "cards";
  const selectable = selectionMode !== "none";

  // Kept here, not in the grid, so the choice survives the switch to cards.
  const [own, setOwn] = useState<Selection>(defaultSelectedKeys ?? new Set<Key>());
  const selection = selectedKeys ?? own;
  const select = (keys: Selection) => {
    setOwn(keys);
    onSelectionChange?.(keys);
  };

  const emptyState = () => <span className="dc-table-empty">{t("noData")}</span>;

  return (
    <div className={className ? `dc-table-wrap ${className}` : "dc-table-wrap"} data-layout={cards ? "cards" : "scroll"}>
      <p id={captionId} className={captionHidden ? "dc-visually-hidden" : "dc-table-caption"}>
        {caption}
      </p>
      {cards ? (
        <TableCards
          captionId={captionId}
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          cell={cell}
          rowLabel={rowLabel}
          sort={sort}
          onSortChange={onSortChange}
          selectionMode={selectionMode}
          selection={selection}
          onSelectionChange={select}
          emptyState={emptyState}
        />
      ) : (
        <div className="dc-table-scroll" role="region" aria-labelledby={captionId} tabIndex={0}>
          <AriaTable
            className="dc-table"
            aria-labelledby={captionId}
            data-sticky-header={stickyHeader || undefined}
            data-selectable={selectable || undefined}
            sortDescriptor={sort}
            onSortChange={(descriptor) =>
              onSortChange?.({ column: String(descriptor.column), direction: descriptor.direction })
            }
            selectionMode={selectionMode}
            selectedKeys={selection}
            onSelectionChange={select}
          >
            <TableHeader>
              {selectable ? (
                <Column className="dc-table-column dc-table-select">
                  {selectionMode === "multiple" ? (
                    <Checkbox slot="selection">{null}</Checkbox>
                  ) : (
                    <span className="dc-visually-hidden">{t("select")}</span>
                  )}
                </Column>
              ) : null}
              <Collection items={columns}>
                {(column) => (
                  <Column
                    id={column.id}
                    isRowHeader={column.id === columns[0]?.id}
                    allowsSorting={column.sortable}
                    className="dc-table-column"
                    data-row-header={column.id === columns[0]?.id || undefined}
                    data-numeric={column.numeric || undefined}
                  >
                    {({ sortDirection }) => (
                      <span className="dc-table-column-label">
                        {column.label}
                        {sortDirection ? (
                          <Icon
                            icon={sortDirection === "ascending" ? ArrowUp : ArrowDown}
                            size="sm"
                            className="dc-table-sort-icon"
                          />
                        ) : null}
                      </span>
                    )}
                  </Column>
                )}
              </Collection>
            </TableHeader>
            <TableBody items={rows.map((row) => ({ key: rowKey(row), row }))} renderEmptyState={emptyState}>
              {(item) => (
                <Row id={item.key} className="dc-table-row">
                  {selectable ? (
                    <Cell className="dc-table-cell dc-table-select">
                      <Checkbox slot="selection">{null}</Checkbox>
                    </Cell>
                  ) : null}
                  <Collection items={columns}>
                    {(column) => (
                      <Cell
                        className="dc-table-cell"
                        data-row-header={column.id === columns[0]?.id || undefined}
                        data-numeric={column.numeric || undefined}
                      >
                        {cell(item.row, column.id)}
                      </Cell>
                    )}
                  </Collection>
                </Row>
              )}
            </TableBody>
          </AriaTable>
        </div>
      )}
    </div>
  );
}
