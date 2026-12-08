# Simplify a City Boundary with a Tolerance Slider

Simplify a GeoJSON polygon in JavaScript with the Geoapify Geometry Operations API `simplify` operation: load a real city boundary, move a tolerance slider, switch `highQuality`, and compare the vertex count and GeoJSON size before and after on a MapLibre map.

## Overview

City boundaries from OpenStreetMap are detailed: Berlin's has 1,025 vertices and 26 KB of GeoJSON. That detail is right for precise measurements and high zoom levels, but heavy for overview maps, mobile clients and storage. The `simplify` operation removes vertices that change the shape less than the tolerance.

The example opens on Berlin. Pick another city (Venice, Oslo, Amsterdam or Seattle) or click the map to load the city at that point. Every setting change sends one Geometry Operations API request; the panel shows the request body and the result.

| Tolerance (degrees) | ≈ North–south | Berlin vertices (`highQuality: true`) |
|---------------------|---------------|---------------------------------------|
| 0.0001 | 11 m | 1,022 of 1,025 |
| 0.001 | 111 m | 308 |
| 0.005 | 557 m | 122 (26.0 KB → 3.1 KB) |
| 0.02 | 2.2 km | 45 |

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a24fef-5321-7b67-9e8a-4eb09afe35cd)

## Screenshot

![Berlin city boundary simplified with the Geoapify Geometry Operations API at tolerance 0.005 degrees: 122 of 1,025 vertices kept, the simplified outline in teal over the dashed red original on a MapLibre map](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/geometry-operations-api/simplify-city-boundary-tolerance-slider/screenshots/simplify-city-boundary-tolerance-slider-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `apiKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout: city list, tolerance slider and input, checkboxes, stats and request body |
| `src/script.js` | Map setup, city boundary requests, the `simplify` request, map layers and stats |
| `src/style.css` | Panel, controls, legend and stats styles |

## Key Code Samples

### Get a City Boundary

Reverse geocoding with `type=city` finds the city at a point, and the Place Details API returns its boundary polygon by `place_id`.

```js
async function getCityBoundary(lon, lat) {
  const reverseParams = new URLSearchParams({ lat, lon, type: "city", format: "geojson", apiKey });
  const reverseResult = await fetch(`https://api.geoapify.com/v1/geocode/reverse?${reverseParams}`).then((r) => r.json());
  const place = reverseResult.features?.[0]?.properties;
  if (!place?.city) return null; // open sea, for example: the nearest result can be a state or a country

  const detailsParams = new URLSearchParams({ id: place.place_id, apiKey });
  const details = await fetch(`https://api.geoapify.com/v2/place-details?${detailsParams}`).then((r) => r.json());
  return details.features.find((feature) => feature.properties.feature_type === "details");
}
```

How it works:

- The `details` feature carries the city's geometry, a `Polygon` or `MultiPolygon` (Berlin and Amsterdam are MultiPolygons).
- A point with no city around it returns a broader result without a `city` field; the example skips it.

### Simplify the Boundary

Send the geometry and the settings to the Geometry Operations API in one `POST` request.

```js
async function simplify(geometry, tolerance, highQuality) {
  const response = await fetch(`https://api.geoapify.com/v1/geometry/operation?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      operation: "simplify",
      geometry,
      params: { tolerance, highQuality },
    }),
  });
  const result = await response.json(); // { type: "geojson", data: Feature }
  return result.data.geometry || result.data;
}
```

How it works:

- `params.tolerance` is in the units of the input coordinates: decimal degrees for GeoJSON longitude and latitude. `0.001` is about 111 m north–south; east–west it is shorter away from the equator.
- `params.highQuality: true` keeps the shape closer at the cost of speed, so it usually keeps a few more vertices.
- The response has `type: "geojson"` and the simplified geometry in `data`, ready for a MapLibre `geojson` source.

### Make the Tolerance a Slider

Useful tolerances range over several orders of magnitude, so the slider is logarithmic: 0 to 100 maps to 0.00001° to 0.05°.

```js
const MIN_TOLERANCE_LOG = -5;
const MAX_TOLERANCE_LOG = Math.log10(0.05);

function rangeToTolerance(value) {
  const log = MIN_TOLERANCE_LOG + (value / 100) * (MAX_TOLERANCE_LOG - MIN_TOLERANCE_LOG);
  return Number(Math.pow(10, log).toPrecision(2));
}

toleranceRange.addEventListener("input", () => {
  toleranceInput.value = rangeToTolerance(Number(toleranceRange.value));
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(simplifyBoundary, 250);
});
```

How it works:

- The number box next to the slider accepts an exact value.
- A short debounce sends one request when the slider stops, and a request counter drops answers that arrive after a newer setting.

### Count Vertices and Size

Count every position of every ring and compare the JSON length of both geometries.

```js
function countVertices(geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.reduce((sum, rings) => sum + rings.reduce((ringSum, ring) => ringSum + ring.length, 0), 0);
}

const sizeBefore = JSON.stringify(originalGeometry).length;
const sizeAfter = JSON.stringify(simplifiedGeometry).length;
```

How it works:

- Measure the reduction from the actual response: the same tolerance removes a different share of vertices from different shapes.
- Keep the original geometry for precise measurements, legal boundaries and high zoom levels; use the simplified one for overview maps.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Geometry Operations API](https://www.geoapify.com/geometry-operations-api/) | Runs spatial operations on GeoJSON, including `simplify`. | [Geometry Operations docs](https://apidocs.geoapify.com/docs/geometry-operations/) | Simplify the boundary |
| [Geoapify Reverse Geocoding API](https://www.geoapify.com/reverse-geocoding-api/) | Finds the city at a point. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | City at the clicked point |
| [Geoapify Place Details API](https://www.geoapify.com/place-details-api/) | Returns place details and geometry by `place_id`. | [Place Details docs](https://apidocs.geoapify.com/docs/place-details/) | City boundary polygon |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the Positron map style for MapLibre. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [MapLibre GL JS](https://maplibre.org/) | Renders the interactive vector map. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | Boundary and vertex layers |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Reverse Geocoding City Boundaries Size Comparison](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/reverse-geocoding-city-boundaries-size-comparison-drag) | Loads city boundaries the same way and drags them to compare size |
| [Visualizing GeoJSON Polygons with Leaflet and Geoapify Isoline API](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/visualizing-geojson-polygons-with-leaflet-and-geoapify-isoline-api) | Renders GeoJSON polygons returned by a Geoapify API |

## Useful Links

- Tutorial on dev.to: [1,025 Vertices to 122: Simplify a City Boundary in JavaScript](https://dev.to/geoapify-maps-api/1025-vertices-to-122-simplify-a-city-boundary-in-javascript-7ko)
- How-to guide: [Simplify a large GeoJSON polygon or line](https://apidocs.geoapify.com/how-to/data-processing/simplify-geojson/)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
