# Four Centers of a Polygon: BBox, Mean, Median and Center of Mass

Calculate the center of a GeoJSON polygon in JavaScript four ways with the Geoapify Geometry Operations API (`center`, `centerMean`, `centerMedian`, `centerOfMass`), show them on a MapLibre map, and check with `pointsWithinPolygon` which of them fall outside the polygon.

## Overview

"The center of a city" is not one point. The bounding box center, the mean and median of the boundary vertices, and the center of mass each answer a different question, and for an irregular shape they can be kilometers apart, sometimes outside the shape itself.

The example opens on Los Angeles. Pick another city (Hamburg, Venice, Berlin or Houston) or click the map to load the city at that point. Each city costs five Geometry Operations API requests: four center operations and one inside check.

| City | Largest distance between centers | Outside the city |
|------|----------------------------------|------------------|
| Los Angeles | 9.5 km | Center of mass: it falls in Beverly Hills, a separate city surrounded by Los Angeles |
| Hamburg | 55.3 km | Bounding box center and center of mass, pulled toward the Neuwerk exclave in the Wadden Sea |
| Venice | 7.9 km | Bounding box center, in the Adriatic Sea off the Lido beach |
| Houston | 9.4 km | none |
| Berlin | 2.1 km | none |

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a250dc-4bc9-7bb9-9b33-600663475bee)

## Screenshot

![Los Angeles city boundary on a MapLibre map with four centers from the Geoapify Geometry Operations API: bounding box center, mean and median of the vertices inside the city, and the center of mass outside it in Beverly Hills, 9.5 km apart](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/geometry-operations-api/four-polygon-centers-bbox-mean-median-center-of-mass/screenshots/four-polygon-centers-bbox-mean-median-center-of-mass-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `apiKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout: city list, center checkboxes, bounding box and vertex toggles, summary |
| `src/script.js` | Map setup, city boundary requests, the four center requests, the inside check, markers and distances |
| `src/style.css` | Panel, badges and marker styles |

## Key Code Samples

### Get a City Boundary

Reverse geocoding with `type=city` finds the city at a point, and the Place Details API returns its boundary polygon by `place_id`.

```js
const reverseParams = new URLSearchParams({ lat, lon, type: "city", format: "geojson", apiKey });
const reverseResult = await fetch(`https://api.geoapify.com/v1/geocode/reverse?${reverseParams}`).then((r) => r.json());
const place = reverseResult.features?.[0]?.properties;
if (!place?.city) return; // open sea, for example: the nearest result can be a state or a country

const detailsParams = new URLSearchParams({ id: place.place_id, apiKey });
const details = await fetch(`https://api.geoapify.com/v2/place-details?${detailsParams}`).then((r) => r.json());
const boundary = details.features?.find((feature) => feature.properties.feature_type === "details");
```

How it works:

- The `details` feature carries the city's geometry, a `Polygon` or `MultiPolygon`.
- Some places have only a point geometry; the example then asks for another city.

### Calculate the Four Centers

Each center is one `POST` request with the operation name and the geometry. The four requests run in parallel.

```js
const OPERATIONS = ["center", "centerMean", "centerMedian", "centerOfMass"];

async function geometryOperation(body) {
  const response = await fetch(`https://api.geoapify.com/v1/geometry/operation?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json(); // { type: "geojson", data: Feature }
}

const points = await Promise.all(
  OPERATIONS.map(async (operation) => {
    const result = await geometryOperation({ operation, geometry });
    return (result.data.geometry || result.data).coordinates; // [lon, lat]
  })
);
```

How it works:

| Operation | What it returns | Good for |
|-----------|-----------------|----------|
| `center` | The middle of the bounding box | A quick map center; ignores the shape |
| `centerMean` | The average of all vertices | Follows where the boundary has the most detail |
| `centerMedian` | The median center of the vertices | Compare with the mean; on these city boundaries the two are 14–150 m apart |
| `centerOfMass` | The area-weighted centroid | The "balance point" of the shape |

- None of the four is guaranteed to lie inside the polygon. Holes (enclaves) and exclaves move them the most.

### Check Which Centers Are Inside

Send all four points and the polygon in one `pointsWithinPolygon` request. The response lists only the points that are inside.

```js
const insideResult = await geometryOperation({
  operation: "pointsWithinPolygon",
  points: points.map((coordinates) => ({ type: "Point", coordinates })),
  polygon: geometry,
});

const insideKeys = new Set(insideResult.data.features.map((feature) => feature.geometry.coordinates.join(",")));
const inside = points.map((coordinates) => insideKeys.has(coordinates.join(",")));
```

How it works:

- The returned points have the same coordinates as the sent ones, so the example matches them by a coordinate key.
- A center outside the city gets a dashed ring on the map and "outside the city" in the panel.

### Measure How Far Apart They Are

The summary shows the largest great-circle distance between any two centers.

```js
function distanceKm([lon1, lat1], [lon2, lat2]) {
  const toRad = (degrees) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

const spread = Math.max(...points.flatMap((a) => points.map((b) => distanceKm(a, b))));
```

How it works:

- A compact shape like Berlin keeps its centers about 2 km apart; Hamburg's exclave spreads them over 55 km.
- If a label or a marker must sit inside the shape, check it with `pointsWithinPolygon` instead of trusting any one center.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Geometry Operations API](https://www.geoapify.com/geometry-operations-api/) | Runs spatial operations on GeoJSON, including centers and `pointsWithinPolygon`. | [Geometry Operations docs](https://apidocs.geoapify.com/docs/geometry-operations/) | Four centers and the inside check |
| [Geoapify Reverse Geocoding API](https://www.geoapify.com/reverse-geocoding-api/) | Finds the city at a point. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | City at the clicked point |
| [Geoapify Place Details API](https://www.geoapify.com/place-details-api/) | Returns place details and geometry by `place_id`. | [Place Details docs](https://apidocs.geoapify.com/docs/place-details/) | City boundary polygon |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the Positron map style for MapLibre. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [MapLibre GL JS](https://maplibre.org/) | Renders the interactive vector map. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | Boundary, bounding box, vertices and center markers |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Simplify a City Boundary with a Tolerance Slider](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/simplify-city-boundary-tolerance-slider) | Loads city boundaries the same way and runs another Geometry Operations API operation on them |
| [Reverse Geocoding City Boundaries Size Comparison](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/reverse-geocoding-city-boundaries-size-comparison-drag) | Loads city boundaries by clicking the map |

## Useful Links

- How-to guide: [How to find the center of a GeoJSON polygon](https://apidocs.geoapify.com/how-to/data-processing/find-polygon-center/)
- Tutorial on dev.to: [The Center of Los Angeles Is in Beverly Hills: 4 Polygon Centers in JS](https://dev.to/geoapify-maps-api/the-center-of-los-angeles-is-in-beverly-hills-4-polygon-centers-in-js-2l5d)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geometry Operations API docs: [https://apidocs.geoapify.com/docs/geometry-operations/](https://apidocs.geoapify.com/docs/geometry-operations/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
