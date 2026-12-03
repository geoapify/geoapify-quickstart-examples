# Drive Time from Many Origins to One Destination on a Map

Calculate the drive time from dozens or hundreds of places to one destination with a single Geoapify Route Matrix API request, color every origin by its minutes on a MapLibre map, and click an origin to draw its route.

## Overview

How long does it take to drive to one place from everywhere around it? This example loads cities, towns and neighbourhoods around Denver, Colorado, from the Places API, sends them all as `sources` with the destination as the only `target`, and colors each origin from green (close) to dark red (30 minutes or more). Click the map to move the destination, click an origin to draw its route with the Routing API.

It opens on Denver Union Station with 31 cities and towns. The **Origins** selector adds villages and suburbs, then neighbourhoods: still one matrix request, up to 1,000 sources for one target.

| Origins around Denver (40 km) | Sources | Fastest | Median | Slowest | Within 15 min | Matrix credits |
|-------------------------------|---------|---------|--------|---------|---------------|----------------|
| Cities and towns | 31 | 6 min | 21 min | 37 min | 7 | 31 |
| + villages and suburbs | 56 | 6 min | 21 min | 37 min | 14 | 56 |
| + neighbourhoods | 347 | 1 min | 21 min | 56 min | 99 | 347 |

Drive times to Denver Union Station, `mode=drive`, default traffic model `free_flow`. With 347 sources the request takes about 15 seconds; the dots stay grey with "…" until the answer arrives.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a236c0-c035-782a-859e-9705cf4b4632)

## Screenshot

![Map of the Denver area with 31 cities and towns as dots colored and labeled by their drive time in minutes to Denver Union Station, a drawn route from Arvada, and a panel with a green-to-red legend and the fastest, median and slowest times](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/matrix-api/drive-time-many-origins-to-one-destination/screenshots/drive-time-many-origins-to-one-destination-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `apiKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout, origins selector, legend, stats |
| `src/script.js` | Map setup, the Places, Route Matrix and Routing API requests, dot colors, popups and stats |
| `src/style.css` | Panel, legend and stats styles |

## Key Code Samples

### Load the Origins

The origins are populated places from the Places API. Each category level adds more places in the same 40 km circle.

```js
const categories = "populated_place.city,populated_place.town"; // + village, suburb, neighbourhood
const url = `https://api.geoapify.com/v2/places?categories=${categories}` +
  `&filter=circle:-104.99,39.74,40000&limit=500&apiKey=YOUR_API_KEY`;

const places = await (await fetch(url)).json();
const origins = places.features.map((feature) => ({
  name: feature.properties.name,
  lon: feature.geometry.coordinates[0],
  lat: feature.geometry.coordinates[1],
}));
```

How it works:

- `filter=circle:lon,lat,radius` takes the radius in meters.
- `limit` defaults to 20, so set it. Every 20 places cost 1 credit.

### Drive Times from Every Origin in One Request

All origins go into `sources`, the destination is the only `target`. The answer has one row per source with one cell.

```js
const response = await fetch("https://api.geoapify.com/v1/routematrix?apiKey=YOUR_API_KEY", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    mode: "drive",
    sources: origins.map((origin) => ({ location: [origin.lon, origin.lat] })), // [lon, lat]
    targets: [{ location: [destination.lon, destination.lat] }],
  }),
});
const result = await response.json();

// time in seconds, distance in meters; both null when there is no route
const cells = result.sources_to_targets.map((row) => row[0]);
const minutes = cells.map((cell) => (cell.time === null ? null : Math.round(cell.time / 60)));
```

How it works:

- Coordinates are `[longitude, latitude]`. The cell order follows the `sources` order.
- One request takes up to 1,000 pairs: with one target, up to 1,000 origins.
- The cost is `max(sources, targets) × min(sources, targets, 10)` credits: 31 origins and 1 target cost 31 credits.
- An origin with no road nearby gets `null` for `time` and `distance`; the sample draws it dark grey.

### Color the Dots and Draw a Clicked Route

The color is stored in each feature, so one circle layer and one symbol layer draw all origins. A click on a dot asks the Routing API for that one route.

```js
map.addLayer({
  id: "origin-circles",
  type: "circle",
  source: "origins",
  paint: { "circle-radius": 12, "circle-color": ["get", "color"], "circle-stroke-color": "#ffffff", "circle-stroke-width": 1.5 },
});

map.on("click", async (event) => {
  const [dot] = map.queryRenderedFeatures(event.point, { layers: ["origin-circles"] });
  if (!dot) return; // the sample moves the destination here

  const [lon, lat] = dot.geometry.coordinates;
  const waypoints = `${lat},${lon}|${destination.lat},${destination.lon}`; // lat,lon here
  const route = await (await fetch(
    `https://api.geoapify.com/v1/routing?waypoints=${waypoints}&mode=drive&apiKey=YOUR_API_KEY`
  )).json();
  map.getSource("route").setData(route); // GeoJSON FeatureCollection
});
```

How it works:

- `queryRenderedFeatures` tells a click on a dot from a click on the map.
- The Routing API takes `lat,lon` waypoints, unlike the matrix's `[lon, lat]`.
- The route's `properties.time` and `properties.distance` match the matrix cell for the same origin (Arvada: 14 min, 14.5 km).

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Route Matrix API](https://www.geoapify.com/route-matrix-api/) | Calculates travel times and distances between many sources and targets in one request. | [Route Matrix API docs](https://apidocs.geoapify.com/docs/route-matrix/) | Drive time from every origin to the destination |
| [Geoapify Places API](https://www.geoapify.com/places-api/) | Finds places by category in an area. | [Places API docs](https://apidocs.geoapify.com/docs/places/) | Cities, towns, villages, suburbs and neighbourhoods as origins |
| [Geoapify Routing API](https://www.geoapify.com/routing-api/) | Calculates a route with its geometry, time and distance. | [Routing API docs](https://apidocs.geoapify.com/docs/routing/) | The route of a clicked origin |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the OSM Bright Grey map style for MapLibre. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [MapLibre GL JS](https://maplibre.org/) | Renders the interactive vector map. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | Dot, label and route layers, marker, popups |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Drive-Time Map in 1-Minute Isoline Bands](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/drive-time-map-one-minute-isoline-bands) | The same Denver drive times as continuous areas around a point |
| [Calculate Driving Distance Matrix](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/calculate-driving-distance-matrix-api) | A full sources × destinations matrix as a table |
| [Process Large Route Matrices](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/calculate-big-matrices-sequential) | Split a matrix above 1,000 pairs into several requests |

## Useful Links

- Tutorial on dev.to: [Same 22 km, 11 Minutes Apart: Map Drive Times from Many Places at Once](https://dev.to/geoapify-maps-api/same-22-km-11-minutes-apart-map-drive-times-from-many-places-at-once-4g4e)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify pricing and credits: [https://www.geoapify.com/pricing/](https://www.geoapify.com/pricing/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
