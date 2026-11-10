import { type MouseEvent, type ReactNode, useId, useRef } from "react";
import { useStrings } from "../i18n/index.ts";
import { Heading, Text } from "../typography/index.ts";
import "./auth-layout.css";

export interface AuthLayoutProps {
  /** The product's mark, usually a link home. It sits in the header. */
  logo: ReactNode;
  /** The level-one heading of the screen. */
  title: ReactNode;
  /** A sentence under the title. */
  description?: ReactNode;
  /** The form, or the words that stand in for it. */
  children: ReactNode;
  /** A panel beside the form on a wide screen and below it on a phone, such as a short list of reasons to continue. */
  aside?: ReactNode;
  /** At the bottom of the page, such as links to other documents. */
  footer?: ReactNode;
  className?: string;
}

/**
 * The frame of a sign-in, sign-up or other account screen: the logo, one card
 * with the title and form, and optionally a panel beside it and a footer. There
 * is one thing to do here, so no navigation is drawn. The panel stacks below
 * the form at 600px and narrower, decided by CSS so the server's markup is
 * already right on a phone. A skip link comes first and moves focus to the
 * single `<main>`.
 */
export function AuthLayout({ logo, title, description, children, aside, footer, className }: AuthLayoutProps) {
  const t = useStrings();
  const main = useRef<HTMLElement>(null);
  const mainId = useId();

  // The anchor alone would scroll; focusing the landmark moves a keyboard or screen reader user's place.
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    main.current?.focus();
  };

  return (
    <div className={className ? `dc-auth ${className}` : "dc-auth"}>
      <a className="dc-auth-skip" href={`#${mainId}`} onClick={skip}>
        {t("skipToContent")}
      </a>
      <header className="dc-auth-header">{logo}</header>
      <div className="dc-auth-body" data-aside={aside ? "" : undefined}>
        <main id={mainId} ref={main} tabIndex={-1} className="dc-auth-main">
          <div className="dc-auth-card">
            <Heading level={1} size="2xl" className="dc-auth-title">
              {title}
            </Heading>
            {description ? (
              <Text className="dc-auth-description" muted>
                {description}
              </Text>
            ) : null}
            {children}
          </div>
        </main>
        {aside ? <aside className="dc-auth-aside">{aside}</aside> : null}
      </div>
      {footer ? <footer className="dc-auth-footer">{footer}</footer> : null}
    </div>
  );
}
