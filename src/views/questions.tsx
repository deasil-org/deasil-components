import { Children, Fragment, isValidElement, type ReactNode, useEffect, useId, useState } from "react";
import type { Key } from "react-aria-components";
import { Disclosure, DisclosureGroup } from "../disclosure/index.ts";
import { textOf } from "../shared/text-of.ts";
import { Eyebrow, Heading, Text } from "../typography/index.ts";
import "./questions.css";

export interface QuestionItem {
  /**
   * Names the question to the group, and is the `id` of the element around it, so `/page#id`
   * reaches it and opens it. Keep it stable, and unique on the page: two Questions on one page
   * need different ids.
   */
  id: string;
  question: string;
  /** The answer. It can hold paragraphs, lists and links. */
  answer: ReactNode;
}

export interface QuestionsProps {
  items: QuestionItem[];
  /** A small label above the title. Needs `title`: without one it is not drawn. */
  eyebrow?: ReactNode;
  /** Titles the section, which then becomes a labelled region. */
  title?: ReactNode;
  /** A sentence under the title. Needs `title`: without one it is not drawn. */
  description?: ReactNode;
  /**
   * The level of the title, and so the questions sit one level below it, at most 6. Without a
   * title it is the level the title would have had. Defaults to 2.
   */
  headingLevel?: 2 | 3 | 4 | 5;
  /** Lets several answers stay open at once. Defaults to true. */
  allowsMultipleExpanded?: boolean;
  className?: string;
}

const LISTS = new Set(["ul", "ol"]);
const BLOCKS = new Set(["p", "div", "section", "blockquote", "h1", "h2", "h3", "h4", "h5", "h6", "li", "pre"]);

/**
 * The answer as paragraphs of plain text. Elements that make a block, such as
 * a paragraph, start a new paragraph; a list runs its items on as one; text and
 * links between blocks stay together as one.
 */
function paragraphs(node: ReactNode): string[] {
  const result: string[] = [];
  let inline = "";
  const flush = () => {
    if (inline.trim()) result.push(inline.trim());
    inline = "";
  };
  const visit = (child: ReactNode) => {
    if (Array.isArray(child)) return child.forEach(visit);
    if (isValidElement<{ children?: ReactNode }>(child)) {
      if (child.type === Fragment) return Children.forEach(child.props.children, visit);
      if (typeof child.type === "string" && LISTS.has(child.type)) {
        flush();
        const items = Children.toArray(child.props.children).map((item) => textOf(item).trim());
        const text = items.filter(Boolean).join(" ");
        if (text) result.push(text);
        return;
      }
      if (typeof child.type === "string" && BLOCKS.has(child.type)) {
        flush();
        const text = textOf(child).trim();
        if (text) result.push(text);
        return;
      }
    }
    inline += textOf(child);
  };
  visit(node);
  flush();
  return result;
}

/** The questions as schema.org FAQPage data, with each answer in plain text. */
export function questionsData(items: readonly QuestionItem[]) {
  return {
    "@type": "FAQPage" as const,
    mainEntity: items.map((item) => ({
      "@type": "Question" as const,
      name: item.question,
      acceptedAnswer: { "@type": "Answer" as const, text: paragraphs(item.answer).join("\n\n") },
    })),
  };
}

/**
 * A list of questions, each a button that opens its answer, on the library's
 * disclosures. With a `title` the section is a labelled region with its own
 * heading. Embed `questionsData(items)` in the page as JSON-LD so search
 * engines can read the same questions.
 */
export function Questions({
  items,
  eyebrow,
  title,
  description,
  headingLevel = 2,
  allowsMultipleExpanded = true,
  className,
}: QuestionsProps) {
  const titleId = useId();
  const itemLevel = (headingLevel + 1) as 3 | 4 | 5 | 6;
  const [expanded, setExpanded] = useState<Set<Key>>(() => new Set());

  // A link to #id opens its question. It happens after mount, so the server's markup is the same
  // for every address, and again when the hash changes. It follows the ids, not the array, so a
  // page that passes a new list on every render does not reopen a question the reader closed.
  const ids = items.map((item) => item.id).join("\n");
  useEffect(() => {
    const known = new Set(ids.split("\n"));
    const openFromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id || !known.has(id)) return;
      setExpanded((current) => (current.has(id) ? current : allowsMultipleExpanded ? new Set(current).add(id) : new Set([id])));
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [ids, allowsMultipleExpanded]);

  const list = (
    <DisclosureGroup
      allowsMultipleExpanded={allowsMultipleExpanded}
      expandedKeys={expanded}
      onExpandedChange={setExpanded}
    >
      {items.map((item) => (
        <div key={item.id} id={item.id} className="dc-question">
          <Disclosure id={item.id} title={item.question} headingLevel={itemLevel}>
            {item.answer}
          </Disclosure>
        </div>
      ))}
    </DisclosureGroup>
  );
  const classes = className ? `dc-questions ${className}` : "dc-questions";

  if (title === undefined) return <div className={classes}>{list}</div>;
  return (
    <section className={classes} aria-labelledby={titleId}>
      <div className="dc-questions-head">
        {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
        <Heading level={headingLevel} id={titleId} className="dc-questions-title">
          {title}
        </Heading>
        {description ? (
          <Text muted className="dc-questions-description">
            {description}
          </Text>
        ) : null}
      </div>
      {list}
    </section>
  );
}
