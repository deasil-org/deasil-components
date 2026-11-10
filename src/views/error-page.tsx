import type { ReactNode } from "react";
import { Heading, Text } from "../typography/index.ts";
import "./error-page.css";

export interface ErrorPageProps {
  /** The HTTP status, such as 404, drawn large above the title. */
  status: number;
  /** The level-one heading, in the caller's words. */
  title: ReactNode;
  /** One or two sentences saying what happened and what to do next. */
  message: ReactNode;
  /** The way out, such as a link or button. */
  action?: ReactNode;
  className?: string;
}

/**
 * What a failed request shows: the status, a title, a message and one way
 * out. It is not a landmark, so it renders inside whatever page it is given,
 * which supplies the `<main>`. The words are the caller's, because what went
 * wrong and where to go are product wording.
 */
export function ErrorPage({ status, title, message, action, className }: ErrorPageProps) {
  return (
    <div className={className ? `dc-error-page ${className}` : "dc-error-page"}>
      <p className="dc-error-status">{status}</p>
      <Heading level={1} size="3xl" className="dc-error-title">
        {title}
      </Heading>
      <Text className="dc-error-message" muted>
        {message}
      </Text>
      {action ? <div className="dc-error-action">{action}</div> : null}
    </div>
  );
}
