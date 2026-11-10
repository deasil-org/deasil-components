import type { GeoFeatureCollection } from "./choropleth.tsx";

/** Three small squares side by side, for stories and tests: no real geography ships with the library. */
export function squares(y = 0): GeoFeatureCollection {
  const square = (id: string, name: string, x: number) => ({
    type: "Feature" as const,
    properties: { id, name },
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [x, y],
          [x, y + 10],
          [x + 10, y + 10],
          [x + 10, y],
          [x, y],
        ],
      ],
    },
  });
  return { type: "FeatureCollection", features: [square("AA", "Alpha", 0), square("BB", "Bravo", 20), square("CC", "Charlie", 40)] };
}
