import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { useStrings } from "../i18n/index.ts";
import { Icon } from "../icons/index.ts";
import { Heading, type HeadingLevel, Text } from "../typography/index.ts";
import "./pricing-table.css";

export interface PricingPlan {
  id: string;
  name: string;
  /** The price as the caller writes it, currency included. The table does no currency formatting. */
  price: ReactNode;
  /** What the price covers, such as "per month". */
  period?: ReactNode;
  description?: ReactNode;
  /** One line each, drawn as a list with a check beside each. */
  features: string[];
  /** The plan's button or link. */
  action: ReactNode;
  /** Marks the plan to recommend with a visible label and a heavier border. */
  highlighted?: boolean;
}

export interface PricingTableProps {
  plans: PricingPlan[];
  /** The level of each plan's heading. Defaults to 3, for a table under a level-two section title. */
  headingLevel?: HeadingLevel;
  /** The label on the highlighted plan. Defaults to the library's word for "Recommended". */
  recommendedLabel?: string;
  className?: string;
}

/**
 * Plans side by side, each a card with its name, price, features and action.
 * At 600px and narrower the cards stack in one column, decided by CSS so the
 * server's markup is already right on a phone. A highlighted plan carries a
 * visible label and a heavier border, so it is never marked by colour alone.
 */
export function PricingTable({ plans, headingLevel = 3, recommendedLabel, className }: PricingTableProps) {
  const t = useStrings(recommendedLabel ? { recommended: recommendedLabel } : undefined);
  return (
    <ul className={className ? `dc-pricing ${className}` : "dc-pricing"}>
      {plans.map((plan) => (
        <li key={plan.id} className="dc-plan" data-highlighted={plan.highlighted ? "true" : "false"}>
          <div className="dc-plan-head">
            <Heading level={headingLevel} size="xl" className="dc-plan-name">
              {plan.name}
            </Heading>
            {plan.highlighted ? <span className="dc-plan-flag">{t("recommended")}</span> : null}
          </div>
          <p className="dc-plan-price">
            <span className="dc-plan-amount">{plan.price}</span>
            {plan.period ? <span className="dc-plan-period">{plan.period}</span> : null}
          </p>
          {plan.description ? (
            <Text size="md" muted className="dc-plan-description">
              {plan.description}
            </Text>
          ) : null}
          <ul className="dc-plan-features">
            {plan.features.map((feature, index) => (
              <li key={index} className="dc-plan-feature">
                <Icon icon={Check} size="sm" className="dc-plan-check" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
          <div className="dc-plan-action">{plan.action}</div>
        </li>
      ))}
    </ul>
  );
}
