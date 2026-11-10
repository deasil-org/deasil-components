import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Button } from "../button/index.ts";
import { useStrings } from "../i18n/use-strings.ts";
import { Icon } from "../icons/index.ts";
import "./pagination.css";

/** Rows a long table shows at a time unless `usePages` is given another page size. */
export const PAGE_SIZE = 15;

export interface Pages<T> {
  /** The rows on the current page. */
  rows: T[];
  page: number;
  pages: number;
  /** How many rows a page holds. */
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

/**
 * One page of `rows`, and the way to the others. A page past the end, after
 * the rows shrink, reads as the last one.
 */
export function usePages<T>(rows: T[], pageSize = PAGE_SIZE): Pages<T> {
  const [asked, onPageChange] = useState(1);
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const page = Math.min(asked, pages);
  return {
    rows: rows.slice((page - 1) * pageSize, page * pageSize),
    page,
    pages,
    pageSize,
    total: rows.length,
    onPageChange,
  };
}

export interface PaginationProps extends Pick<Pages<unknown>, "page" | "pages" | "onPageChange"> {
  /** Names the navigation for assistive technology, for example "Pages of results". */
  "aria-label": string;
  className?: string;
}

/**
 * Previous and next under a long table, with where the page is in the whole.
 * It renders nothing when every row fits on one page. The buttons are icons
 * named in the active language, so a long translation never widens them.
 */
export function Pagination({ "aria-label": label, page, pages, onPageChange, className }: PaginationProps) {
  const t = useStrings();
  if (pages <= 1) return null;
  return (
    <nav className={className ? `dc-pagination ${className}` : "dc-pagination"} aria-label={label}>
      <p className="dc-pagination-place" aria-live="polite">
        {t("pageOf", { page, pages })}
      </p>
      <div className="dc-pagination-buttons">
        <Button
          variant="outlined"
          aria-label={t("previousPage")}
          isDisabled={page <= 1}
          onPress={() => onPageChange(page - 1)}
        >
          <Icon icon={ChevronLeft} className="dc-pagination-icon" />
        </Button>
        <Button
          variant="outlined"
          aria-label={t("nextPage")}
          isDisabled={page >= pages}
          onPress={() => onPageChange(page + 1)}
        >
          <Icon icon={ChevronRight} className="dc-pagination-icon" />
        </Button>
      </div>
    </nav>
  );
}
