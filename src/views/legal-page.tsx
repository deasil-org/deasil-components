import {
  Children,
  cloneElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useId,
} from "react";
import { Link as AriaLink, useLocale } from "react-aria-components";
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
  /** When the text was last changed. Written for the active language, in UTC. */
  updated?: Date;
  /** The document itself. Each `<h2>` joins "On this page", and gets an id made from its words if it has none. */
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
  const body = flat.map((child) => {
    if (!isValidElement<{ id?: string; children?: ReactNode }>(child) || child.type !== "h2") return child;
    const title = textOf(child.props.children);
    const id = child.props.id ?? slug(title);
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
  const day = updated
    ? new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(
        updated,
      )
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
                    <AriaLink href={`#${section.id}`}>{section.title}</AriaLink>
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
                    <AriaLink href={document.href}>{document.label}</AriaLink>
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
