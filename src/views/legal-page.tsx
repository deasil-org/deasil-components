import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
} from "react";
import { useLocale } from "react-aria-components";
import { Link } from "../button/index.ts";
import { useStrings } from "../i18n/index.ts";
import { Heading, Prose, Text } from "../typography/index.ts";
import "./legal-page.css";

export interface LegalPageOtherDocument {
  href: string;
  label: string;
}

export interface LegalPageProps {
  /** The level-one heading. */
  title: string;
  /**
   * When the text was last changed, as a calendar date: a `Date` or a `"YYYY-MM-DD"` string. The date is read
   * from its UTC fields, so the server and the browser agree and nobody sees the day before. Build a
   * `Date` with `Date.UTC(...)` or `new Date("YYYY-MM-DD")`, not as local midnight.
   */
  updated?: Date | string;
  /** The document itself. Each direct `<h2>` child (fragments are looked into) joins "On this page", and gets an id made from its words if it has none. */
  children: ReactNode;
  /** Links to the site's other documents, listed beside the text. */
  otherDocuments?: LegalPageOtherDocument[];
  className?: string;
}

export interface LegalSection {
  id: string;
  title: string;
}

function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

// Accents are dropped rather than turned into hyphens, so a French or German
// heading gets an id a person can read in the address.
function slug(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Reads the list from the document's own `<h2>`s, giving each an id to link to,
 * so a section added to a document joins the list without anyone keeping two
 * copies of its title. It happens while rendering, so the list is in the HTML
 * the server sends and works without JavaScript.
 */
export function withSections(children: ReactNode): { body: ReactNode; sections: LegalSection[] } {
  const sections: LegalSection[] = [];
  // A fragment's children are the document's too.
  const flat = Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment
      ? Children.toArray(child.props.children)
      : [child],
  );
  const used = new Set<string>();
  for (const child of flat) {
    if (isValidElement<{ id?: string }>(child) && child.type === "h2" && child.props.id) used.add(child.props.id);
  }
  let position = 0;
  const body = flat.map((child) => {
    if (!isValidElement<{ id?: string; children?: ReactNode }>(child) || child.type !== "h2") return child;
    position += 1;
    const title = textOf(child.props.children);
    let id = child.props.id;
    if (id === undefined) {
      // No letters or digits to make an id from, so it is named by its place; a repeat gets a number.
      const base = slug(title) || `section-${position}`;
      id = base;
      for (let n = 2; used.has(id); n += 1) id = `${base}-${n}`;
      used.add(id);
    }
    sections.push({ id, title });
    return cloneElement(child as ReactElement<{ id?: string }>, { id });
  });
  return { body, sections };
}

/**
 * A long document in a readable column: the title, the day it was updated, the
 * text at `--dc-layout-measure`, and beside it (below it on a phone) an "On
 * this page" list built from the text's `<h2>`s and links to the other
 * documents. The page carries no text of its own; the document is the
 * caller's. It is not a landmark, so it renders inside the page's `<main>`.
 */
export function LegalPage({ title, updated, children, otherDocuments, className }: LegalPageProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const { body, sections } = withSections(children);
  const sectionsId = useId();
  const othersId = useId();
  const date = typeof updated === "string" ? new Date(`${updated}T00:00:00Z`) : updated;
  const day = date
    ? new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(date)
    : null;

  return (
    <div className={className ? `dc-legal ${className}` : "dc-legal"}>
      <article className="dc-legal-article">
        <header className="dc-legal-head">
          <Heading level={1} size="3xl" className="dc-legal-title">
            {title}
          </Heading>
          {day ? (
            <Text size="sm" muted>
              {t("updatedOn", { date: day })}
            </Text>
          ) : null}
        </header>
        <Prose className="dc-legal-body">{body}</Prose>
      </article>
      {sections.length || otherDocuments?.length ? (
        <div className="dc-legal-aside">
          {sections.length ? (
            <nav aria-labelledby={sectionsId} className="dc-legal-toc">
              <p className="dc-legal-aside-head" id={sectionsId}>
                {t("onThisPage")}
              </p>
              <ul>
                {sections.map((section) => (
                  <li key={section.id}>
                    <Link href={`#${section.id}`}>{section.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
          {otherDocuments?.length ? (
            <nav aria-labelledby={othersId} className="dc-legal-others">
              <p className="dc-legal-aside-head" id={othersId}>
                {t("otherDocuments")}
              </p>
              <ul>
                {otherDocuments.map((document) => (
                  <li key={document.href}>
                    <Link href={document.href}>{document.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
