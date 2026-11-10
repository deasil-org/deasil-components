import { useId, useMemo, useRef, useState } from "react";
import { useLocale } from "react-aria-components";
import { formatNumber, useStrings } from "../i18n/index.ts";
import { ChartFrame, type ChartFrameProps } from "./chart-frame.tsx";
import { BAR_WIDTH, layoutFlow, type Flow, type FlowDirection, type FlowNode, type FlowView } from "./sankey-layout.ts";
import "./flow.css";

// A flow as steps and bands: bars or cards from one layout. Choosing a step is
// a link, so the path narrows with or without script; its path stays solid and
// the rest fades. Pointing at a step previews the same. One hue: a flow holds
// more steps than any palette has colours, and each step says what it is in
// text, so nothing rests on colour.

const WIDTH = 960;
const PAD = 8;
// About this many pixels a character of the 12px name takes, and the room
// the share beside it needs: a name is cut to what its card can hold.
const CHAR = 6.8;
const SHARE_ROOM = 38;

function short(label: string, room: number): string {
  const most = Math.max(4, Math.floor(room / CHAR));
  return label.length > most ? `${label.slice(0, most - 1)}…` : label;
}

/** A share of the start: "<1%", "40%", ">99%", as the language writes a percentage. */
function sharePercent(value: number, start: number, locale: string): string {
  if (start <= 0) return "";
  const share = value / start;
  const format = (each: number) => formatNumber(each, locale, { style: "percent", maximumFractionDigits: 0 });
  return share > 0 && share < 0.01 ? `<${format(0.01)}` : share > 0.99 && share < 1 ? `>${format(0.99)}` : format(share);
}

export interface SankeyProps extends Pick<ChartFrameProps, "empty" | "onRetry" | "message" | "headingLevel" | "className"> {
  /** Names the chart's region and heads it. */
  title: string;
  /** The columns of steps, how much each holds and what moved between them. */
  flow: Flow;
  /** Which way the flow reads. Defaults to `forward`. */
  direction?: FlowDirection;
  /** Slim bars with a label beside each, or whole cards. Defaults to `bars`. */
  view?: FlowView;
  /** Makes each step a link to where it is chosen; without it the steps are not links. */
  nodeHref?: (column: number, step: string) => string;
  /**
   * What a bundle holds, which its name does not say: read out and shown in
   * its tooltip. Called for every node; return nothing to say nothing.
   */
  explain?: (node: FlowNode) => string | undefined;
  /** Writes a value with its unit in the product's language. Defaults to the number for the active language. */
  formatValue?: (value: number) => string;
  /** Where the data stands. Defaults to `ready`. */
  status?: ChartFrameProps["status"];
}

/**
 * Steps as tall as their values and bands as wide as theirs, in columns. The
 * drawing keeps a readable width and scrolls sideways inside its frame on a
 * narrow screen, in a region the keyboard can reach. Arrow keys move between
 * the steps that are links; the table offers the same numbers.
 */
export function Sankey({
  title,
  flow,
  direction = "forward",
  view = "bars",
  nodeHref,
  explain,
  formatValue,
  status = "ready",
  empty,
  onRetry,
  message,
  headingLevel,
  className,
}: SankeyProps) {
  const t = useStrings();
  const { locale } = useLocale();
  // An id that is safe inside url(#…): React's own may hold colons.
  const hatch = `dc-flow-hatch-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const frame = { title, empty, onRetry, message, headingLevel, className };
  const other = t("flowOther");
  const dropOff = t("flowDropOff");
  const noEarlierStep = t("flowNoEarlierStep");
  const { nodes, bands, height, labelWidth } = useMemo(
    () => layoutFlow(flow, { direction, view, width: WIDTH, labels: { other, dropOff, noEarlierStep } }),
    [flow, direction, view, other, dropOff, noEarlierStep],
  );
  const [hovered, setHovered] = useState<string | null>(null);
  // React types an <a> as HTML even inside an <svg>; all this needs is focus.
  const links = useRef(new Map<string, { focus(): void }>());
  const start = flow.total ?? 0;

  if (status !== "ready" && status !== "partial") return <ChartFrame {...frame} status={status} />;
  if (nodes.length === 0) return <ChartFrame {...frame} status="empty" />;

  // The share of the step before a step's column: the column before it, or,
  // read backward, the one after it.
  const previousOf = (column: number) =>
    flow.columns.find((each) => each.index === (direction === "backward" ? column + 1 : column - 1))?.total ?? null;
  const summary = (node: FlowNode) =>
    t("flowNode", { name: node.label, value: write(node.value), share: sharePercent(node.value, start, locale) });
  const detail = (node: FlowNode) => {
    const previous = previousOf(node.column);
    return previous
      ? t("flowNodeAfter", {
          name: node.label,
          value: write(node.value),
          share: sharePercent(node.value, start, locale),
          previous: sharePercent(node.value, previous, locale),
        })
      : summary(node);
  };

  // The path: every chosen step, and the one pointed at.
  const active = new Set(nodes.filter((node) => node.chosen).map((node) => node.key));
  if (hovered) active.add(hovered);
  const lit = (band: (typeof bands)[number]) => active.has(band.from) || active.has(band.to);
  const litNodes = new Set([...active, ...bands.filter(lit).flatMap((band) => [band.from, band.to])]);
  const focusing = active.size > 0;

  // Arrow keys move between the steps that are links: up and down within a
  // column, left and right to the nearest step of the next column over.
  const selectable = nodes.filter((node) => node.kind === "step");
  function move(from: FlowNode, key: string): boolean {
    const same = selectable.filter((node) => node.column === from.column);
    let target: FlowNode | undefined;
    if (key === "ArrowDown") target = same[same.indexOf(from) + 1];
    if (key === "ArrowUp") target = same[same.indexOf(from) - 1];
    if (key === "ArrowRight" || key === "ArrowLeft") {
      const columns = [...new Set(selectable.map((node) => node.column))].sort((a, b) => a - b);
      const next = columns[columns.indexOf(from.column) + (key === "ArrowRight" ? 1 : -1)];
      target = selectable.filter((node) => node.column === next).sort((a, b) => Math.abs(a.y - from.y) - Math.abs(b.y - from.y))[0];
    }
    if (target) links.current.get(target.key)?.focus();
    return Boolean(target);
  }

  function mark(node: FlowNode) {
    const faded = focusing && !litNodes.has(node.key);
    const state = { "data-faded": faded || undefined, "data-lit": (focusing && litNodes.has(node.key)) || undefined };
    const fill = node.kind === "drop" ? "dc-flow-drop" : node.kind === "other" ? "dc-flow-other" : "dc-flow-step";
    // Other's shape is hatched: its class sets no fill, so the pattern holds.
    const shape = node.kind === "other" ? "dc-flow-hatched" : fill;
    const pattern = node.kind === "other" ? `url(#${hatch})` : undefined;
    const share = sharePercent(node.value, start, locale);
    if (view === "bars") {
      return (
        <g {...state}>
          <rect className={`dc-flow-bar ${shape}`} x={node.x} y={node.y} width={BAR_WIDTH} height={Math.max(2, node.height)} rx={2} fill={pattern} data-chosen={node.chosen || undefined} />
          <rect className="dc-flow-label" x={node.labelX} y={node.y} width={labelWidth} height={22} rx={5} />
          <text className="dc-flow-name" x={node.labelX + 8} y={node.y + 15} aria-hidden="true">
            {short(node.label, labelWidth - 16 - SHARE_ROOM)}
          </text>
          <text className="dc-flow-share" x={node.labelX + labelWidth - 8} y={node.y + 15} textAnchor="end" aria-hidden="true">
            {share}
          </text>
        </g>
      );
    }
    return (
      <g {...state}>
        <rect className={`dc-flow-card ${shape}`} x={node.x} y={node.y} width={node.width} height={node.slot} rx={8} fill={pattern} data-chosen={node.chosen || undefined} />
        <rect className={`dc-flow-edge ${fill}`} x={node.x} y={node.y} width={4} height={node.slot} rx={2} />
        <text className="dc-flow-name" x={node.x + 12} y={node.y + 15} aria-hidden="true">
          {short(node.label, node.width - 20)}
        </text>
        <text className="dc-flow-share" x={node.x + 12} y={node.y + 29} aria-hidden="true">
          {t("flowOfStart", { share })}
        </text>
      </g>
    );
  }

  const table = (
    <table className="dc-chart-data-table">
      <caption className="dc-visually-hidden">{title}</caption>
      <thead>
        <tr>
          <th scope="col">{t("flowColumn")}</th>
          <th scope="col">{t("flowStep")}</th>
          <th scope="col" className="dc-chart-numeric">
            {title}
          </th>
          <th scope="col" className="dc-chart-numeric">
            {t("share")}
          </th>
        </tr>
      </thead>
      <tbody>
        {nodes.map((node) => (
          <tr key={node.key}>
            <td className="dc-chart-numeric">{node.column}</td>
            <th scope="row">
              {nodeHref && node.kind === "step" && node.step !== null ? (
                <a className="dc-flow-table-link" href={nodeHref(node.column, node.step)}>
                  {node.label}
                </a>
              ) : (
                node.label
              )}
            </th>
            <td className="dc-chart-numeric">{write(node.value)}</td>
            <td className="dc-chart-numeric">{sharePercent(node.value, start, locale)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <ChartFrame {...frame} status={status} table={table}>
      <div className="dc-flow-scroll" role="region" aria-label={t("flowRegion", { title })} tabIndex={0}>
        <div className="dc-flow" data-view={view}>
          <svg viewBox={`${-PAD} ${-PAD} ${WIDTH + 2 * PAD} ${height + 2 * PAD}`} role="group" aria-label={title}>
            <defs>
              <pattern id={hatch} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect className="dc-flow-hatch-ground" width="6" height="6" />
                <line className="dc-flow-hatch-line" x1="0" y1="0" x2="0" y2="6" />
              </pattern>
            </defs>
            {bands.map((band) => (
              <path
                key={band.key}
                className="dc-flow-band"
                d={band.path}
                strokeWidth={Math.max(1, band.width)}
                data-other={band.other || undefined}
                data-lit={(focusing && lit(band)) || undefined}
                data-faded={(focusing && !lit(band)) || undefined}
              />
            ))}
            {nodes.map((node) => {
              const why = explain?.(node);
              if (node.kind !== "step" || node.step === null || !nodeHref) {
                return (
                  <g key={node.key} role="img" aria-label={summary(node)}>
                    <title>{detail(node)}</title>
                    {why ? <desc>{why}</desc> : null}
                    {mark(node)}
                  </g>
                );
              }
              return (
                <a
                  key={node.key}
                  className="dc-flow-link"
                  data-touch-target-exempt="The report table below lists the same steps as full-size links, the touch path under WCAG 2.5.8."
                  ref={(element) => {
                    if (element) links.current.set(node.key, element);
                    else links.current.delete(node.key);
                  }}
                  href={nodeHref(node.column, node.step)}
                  aria-label={summary(node)}
                  aria-current={node.chosen ? "true" : undefined}
                  onPointerEnter={() => setHovered(node.key)}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(node.key)}
                  onBlur={() => setHovered(null)}
                  onKeyDown={(event) => {
                    if (event.key.startsWith("Arrow") && move(node, event.key)) event.preventDefault();
                  }}
                >
                  <title>{detail(node)}</title>
                  {why ? <desc>{why}</desc> : null}
                  {mark(node)}
                </a>
              );
            })}
          </svg>
        </div>
      </div>
    </ChartFrame>
  );
}
