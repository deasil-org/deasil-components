import { Children, Fragment, isValidElement, type ReactNode, useId } from "react";
import { Disclosure, DisclosureGroup } from "../disclosure/index.ts";
import { textOf } from "../shared/text-of.ts";
import { Eyebrow, Heading, Text } from "../typography/index.ts";
import "./questions.css";

export interface QuestionItem {
  /** Names the question to the group; keep it stable. */
  id: string;
  question: string;
  /** The answer. It can hold paragraphs, lists and links. */
  answer: ReactNode;
}

export interface QuestionsProps {
  items: QuestionItem[];
  /** A small label above the title. Only drawn with a title. */
  eyebrow?: ReactNode;
  /** Titles the section, which then becomes a labelled region. */
  title?: ReactNode;
  /** A sentence under the title. Only drawn with a title. */
  description?: ReactNode;
  /**
   * The level of the title. The questions sit one level below it, to a most of six; without a
   * title it is the level the title would have had. Defaults to 2.
   */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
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
  const itemLevel = Math.min(6, headingLevel + 1) as 2 | 3 | 4 | 5 | 6;
  const list = (
    <DisclosureGroup allowsMultipleExpanded={allowsMultipleExpanded}>
      {items.map((item) => (
        <Disclosure key={item.id} id={item.id} title={item.question} headingLevel={itemLevel}>
          {item.answer}
        </Disclosure>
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
