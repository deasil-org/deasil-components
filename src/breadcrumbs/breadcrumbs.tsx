import { ChevronRight } from "lucide-react";
import { Breadcrumb, Breadcrumbs as AriaBreadcrumbs, Link } from "react-aria-components";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import "./breadcrumbs.css";

export interface Crumb {
  label: string;
  /** Without one, an earlier item is plain text. The last item is never a link. */
  href?: string;
}

export interface BreadcrumbsProps {
  /** The trail from the top down to the current page, which comes last. */
  items: Crumb[];
  /** Names the navigation. Defaults to the library's word for it in the active language. */
  label?: string;
  className?: string;
}

/**
 * Where a page sits: links up the way, then the page itself, marked as the
 * current page and never a link to itself, whether or not it has an `href`.
 * A long trail wraps onto more lines rather than hiding items.
 */
export function Breadcrumbs({ items, label, className }: BreadcrumbsProps) {
  const t = useStrings();
  const last = items.length - 1;
  return (
    <nav aria-label={label ?? t("breadcrumb")} className={className ? `dc-breadcrumbs ${className}` : "dc-breadcrumbs"}>
      <AriaBreadcrumbs className="dc-breadcrumbs-list">
        {items.map((item, index) => (
          <Breadcrumb key={`${index}-${item.label}`} id={index} className="dc-breadcrumb">
            {index === last || !item.href ? (
              <span
                className="dc-breadcrumb-current"
                aria-current={index === last ? "page" : undefined}
                data-current={index === last ? "true" : undefined}
              >
                {item.label}
              </span>
            ) : (
              <>
                <Link className="dc-breadcrumb-link" href={item.href}>
                  {item.label}
                </Link>
                <Icon icon={ChevronRight} size="sm" className="dc-breadcrumb-separator" />
              </>
            )}
          </Breadcrumb>
        ))}
      </AriaBreadcrumbs>
    </nav>
  );
}
