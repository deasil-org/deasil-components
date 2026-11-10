import { geoAlbersUsa, geoBounds, geoConicConformal, geoNaturalEarth1, geoPath, type GeoProjection } from "d3-geo";
import { useId, useMemo, useRef, useState } from "react";
import { useLocale } from "react-aria-components";
import { formatNumber, useStrings } from "../i18n/index.ts";
import { bandLabel, bandOf, bandsFor } from "./bands.ts";
import { ChartFrame, type ChartFrameProps } from "./chart-frame.tsx";
import { shareText } from "./states.ts";
import "./maps.css";

// Drawn in a fixed viewBox and scaled to the panel, as the charts are.
const WIDTH = 640;
const EXTENT_PAD = 4;

/** A shape on the map. Any GeoJSON feature fits. */
export interface GeoFeature {
  type: "Feature";
  id?: string | number;
  properties: Record<string, unknown> | null;
  geometry: { type: string } | null;
}

/** The regions to draw: a GeoJSON FeatureCollection. A minimal type, named so it cannot be mistaken for the GeoJSON packages' own `FeatureCollection`. The library carries no geography of its own. */
export interface GeoFeatureCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

/** How the shapes are projected onto the page. */
export type MapProjection = "naturalEarth" | "albersUsa" | "conformalConic";

export interface ChoroplethProps extends Pick<ChartFrameProps, "empty" | "onRetry" | "message" | "headingLevel" | "className"> {
  /** Names the map's region and heads it. */
  title: string;
  /** The regions to draw. */
  geography: GeoFeatureCollection;
  /** Each region's value, by its id. Values that are not above zero are not shaded. */
  values: Record<string, number>;
  /** The property of a feature that holds its id, which `values` is keyed by. Falls back to the feature's own `id`. Defaults to `"id"`. */
  idProperty?: string;
  /** The property of a feature that holds its name. Falls back to the id. Defaults to `"name"`. */
  nameProperty?: string;
  /**
   * How the shapes are projected: `naturalEarth` for the world, `albersUsa` for
   * the United States with Alaska and Hawaii as insets, and `conformalConic` for
   * any one country, turned to its own central meridian. Defaults to `naturalEarth`.
   */
  projection?: MapProjection;
  /** Makes each region's name in the table a link. */
  href?: (id: string) => string;
  /** Called with a region's id when its shape is clicked, or Enter is pressed on it by keyboard. */
  onSelect?: (id: string) => void;
  /** Writes a value with its unit. Defaults to the number for the active language. */
  formatValue?: (value: number) => string;
  /** Where the data stands. Defaults to `ready`. */
  status?: ChartFrameProps["status"];
}

type Region = { id: string; name: string };

function regionOf(feature: GeoFeature, idProperty: string, nameProperty: string): Region | null {
  const raw = feature.properties?.[idProperty] ?? feature.id;
  if (raw === undefined || raw === null || raw === "") return null;
  const id = String(raw);
  const name = feature.properties?.[nameProperty];
  return { id, name: typeof name === "string" && name ? name : id };
}

function projectionFor(kind: MapProjection, collection: GeoFeatureCollection): GeoProjection {
  if (kind === "naturalEarth") return geoNaturalEarth1();
  if (kind === "albersUsa") return geoAlbersUsa();
  // The standard parallels sit a sixth of the way in from each end of the
  // country's latitudes.
  const [[west, south], [east, north]] = geoBounds(collection as never);
  // Nothing to measure (no features, or none with a geometry): the bounds are not numbers.
  if (![west, south, east, north].every(Number.isFinite)) return geoConicConformal();
  const span = north - south;
  // Turned to the country's own central meridian, so it is drawn upright; a
  // country crossing the antimeridian has its west edge east of its east.
  const centre = west <= east ? (west + east) / 2 : ((((west + east + 360) / 2 + 180) % 360) - 180);
  return geoConicConformal()
    .rotate([-centre, 0])
    .parallels([south + span / 6, north - span / 6]);
}

/**
 * Regions shaded in up to five bands by value. Pass the shapes as GeoJSON and a
 * value for each region's id; the library draws no geography of its own. By
 * keyboard the map is one stop: the arrow keys move between the shaded regions,
 * highest first, Enter selects the active one, and a status line names it.
 * The table behind the Table switch carries every value, and is the way to read
 * them when colours are forced or a finger cannot hit a small shape.
 */
export function Choropleth({
  title,
  geography,
  values,
  idProperty = "id",
  nameProperty = "name",
  projection = "naturalEarth",
  href,
  onSelect,
  formatValue,
  status = "ready",
  empty,
  onRetry,
  message,
  headingLevel,
  className,
}: ChoroplethProps) {
  const t = useStrings();
  const { locale } = useLocale();
  const hintId = useId();
  const write = formatValue ?? ((value: number) => formatNumber(value, locale));
  const [active, setActive] = useState<string | null>(null);
  // Set while a pointer is pressed, so a mouse click focusing the map does
  // not jump to the first region as arriving by keyboard does.
  const pointing = useRef(false);
  const height = projection === "naturalEarth" ? 330 : 400;

  const { shapes, paths, names, project } = useMemo(() => {
    const regions = geography.features.map((feature) => ({ feature, region: regionOf(feature, idProperty, nameProperty) }));
    const shapes = regions.filter((each): each is { feature: GeoFeature; region: Region } => each.region !== null);
    const extent: [[number, number], [number, number]] = [
      [EXTENT_PAD, EXTENT_PAD],
      [WIDTH - EXTENT_PAD, height - EXTENT_PAD],
    ];
    const project = projectionFor(projection, geography).fitExtent(extent, geography as never);
    const path = geoPath(project);
    return {
      shapes,
      paths: shapes.map(({ feature }) => path(feature as never) ?? ""),
      names: new Map(shapes.map(({ region }) => [region.id, region.name])),
      project: path,
    };
  }, [geography, idProperty, nameProperty, projection, height]);

  const nameOf = (id: string) => names.get(id) ?? id;
  // Every value, highest first: the table's order, and the order the arrow keys follow.
  const rows = Object.entries(values)
    .filter(([, value]) => Number.isFinite(value))
    .map(([id, value]) => ({ id, value, label: nameOf(id) }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, locale));
  const counted = rows.filter((row) => row.value > 0);
  const total = counted.reduce((sum, row) => sum + row.value, 0);
  const drawn = counted.filter((row) => names.has(row.id));
  const byId = new Map(drawn.map((row) => [row.id, row]));
  const bands = bandsFor(counted.map((row) => row.value));
  const missing = counted.length - drawn.length;

  const frame = { title, empty, onRetry, message, headingLevel, className };
  if (status !== "ready" && status !== "partial") return <ChartFrame {...frame} status={status} />;

  const activeRow = active ? byId.get(active) : undefined;
  const sentence = (row: { label: string; value: number }) =>
    t("mapRegion", { name: row.label, value: write(row.value), share: shareText(row.value, total, t, locale) });
  const top = counted[0];
  const summary = !top
    ? t("mapNothing", { title })
    : counted.length === 1
      ? t("mapSummaryOne", { title, top: top.label, value: write(top.value) })
      : t("mapSummary", { title, count: formatNumber(counted.length, locale), top: top.label, value: write(top.value) });
  const activeFeature = active ? shapes.findIndex(({ region }) => region.id === active) : -1;
  // A shape with no geometry has no centre; the tooltip then sits mid-map rather than at NaN.
  const centreX = activeFeature >= 0 ? project.centroid(shapes[activeFeature]!.feature as never)[0] : 0;
  const tooltipX = Number.isFinite(centreX) ? centreX : WIDTH / 2;

  function step(to: "next" | "previous" | "first" | "last") {
    if (drawn.length === 0) return;
    const at = drawn.findIndex((row) => row.id === active);
    const next =
      to === "first" ? 0 : to === "last" ? drawn.length - 1 : at < 0 ? 0 : Math.min(drawn.length - 1, Math.max(0, at + (to === "next" ? 1 : -1)));
    setActive(drawn[next]!.id);
  }

  const table = (
    <table className="dc-chart-data-table">
      <caption className="dc-visually-hidden">{title}</caption>
      <thead>
        <tr>
          <th scope="col">{t("mapRegionColumn")}</th>
          <th scope="col" className="dc-chart-numeric">
            {title}
          </th>
          <th scope="col" className="dc-chart-numeric">
            {t("share")}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            <th scope="row">
              {href ? (
                <a className="dc-map-table-link" href={href(row.id)}>
                  {row.label}
                </a>
              ) : (
                row.label
              )}
            </th>
            <td className="dc-chart-numeric">{write(row.value)}</td>
            <td className="dc-chart-numeric">{row.value > 0 ? shareText(row.value, total, t, locale) : "—"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );

  return (
    <ChartFrame {...frame} status={status} table={table}>
      <div className="dc-map-plot">
        <svg
          className="dc-map-svg"
          viewBox={`0 0 ${WIDTH} ${height}`}
          role="img"
          aria-label={summary}
          aria-describedby={hintId}
          tabIndex={0}
          onPointerDown={() => (pointing.current = true)}
          onPointerUp={() => (pointing.current = false)}
          onFocus={() => {
            if (pointing.current) return;
            setActive((current) => current ?? drawn[0]?.id ?? null);
          }}
          onBlur={() => setActive(null)}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowDown") step("next");
            else if (event.key === "ArrowLeft" || event.key === "ArrowUp") step("previous");
            else if (event.key === "Home") step("first");
            else if (event.key === "End") step("last");
            else if (event.key === "Escape" && active !== null) {
              // Clears the region, and no more: a second Escape reaches an enclosing dialog.
              setActive(null);
              event.stopPropagation();
            } else if (event.key === "Enter" && activeRow && onSelect) onSelect(activeRow.id);
            else return;
            event.preventDefault();
          }}
        >
          {shapes.map(({ region }, index) => {
            const row = byId.get(region.id);
            const band = row ? bandOf(bands, row.value) : null;
            return (
              <path
                key={region.id}
                d={paths[index]}
                data-shape={region.id}
                className={`dc-map-shape ${band ? `dc-map-band-${band.index}` : "dc-map-shape-none"}`}
                data-region={row ? "" : undefined}
                data-selectable={row && onSelect ? "" : undefined}
                data-touch-target-exempt={
                  row && onSelect ? "The table below lists the same regions as full-size links, the touch path under WCAG 2.5.8." : undefined
                }
                data-active={active === region.id || undefined}
                onPointerEnter={row ? () => setActive(region.id) : undefined}
                // A finger lifts as soon as it has tapped, so the region stays until the next tap.
                onPointerLeave={row ? (event) => event.pointerType !== "touch" && setActive(null) : undefined}
                onClick={row && onSelect ? () => onSelect(region.id) : undefined}
              />
            );
          })}
        </svg>
        <span id={hintId} className="dc-visually-hidden">
          {t("mapHint")}
        </span>
        {/* The active shape's figures, as the charts show theirs: the visible
            parts for the eye, one sentence for a screen reader. */}
        <div
          className="dc-chart-tooltip"
          role="status"
          data-open={activeRow ? true : undefined}
          data-side={tooltipX > WIDTH / 2 ? "left" : "right"}
          style={activeRow ? { left: `${(tooltipX / WIDTH) * 100}%` } : undefined}
        >
          {activeRow ? (
            <>
              <p className="dc-chart-tooltip-day" aria-hidden="true">
                {activeRow.label}
              </p>
              <p className="dc-chart-tooltip-value" aria-hidden="true">
                {`${write(activeRow.value)} · ${shareText(activeRow.value, total, t, locale)}`}
              </p>
              <span className="dc-visually-hidden">{sentence(activeRow)}</span>
            </>
          ) : null}
        </div>
      </div>
      {bands.length > 0 ? (
        <ul className="dc-map-legend" aria-label={t("chartLegend", { title })}>
          {bands.map((band) => (
            <li key={band.index}>
              <span className={`dc-map-swatch dc-map-swatch-${band.index}`} aria-hidden="true" />
              {bandLabel(band, locale)}
            </li>
          ))}
          <li>
            <span className="dc-map-swatch dc-map-swatch-none" aria-hidden="true" />
            {t("noData")}
          </li>
        </ul>
      ) : (
        <p className="dc-map-note">{summary}</p>
      )}
      {missing > 0 ? <p className="dc-map-note">{t(missing === 1 ? "mapMissingOne" : "mapMissingMany", { count: formatNumber(missing, locale) })}</p> : null}
    </ChartFrame>
  );
}
