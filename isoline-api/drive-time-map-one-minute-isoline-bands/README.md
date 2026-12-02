# Drive-Time Map in 1-Minute Isoline Bands

Draw a drive-time map with 30 one-minute bands around any point: three Geoapify Isoline API requests of 10 ranges each, colored from green to dark red and drawn under the roads of a MapLibre map.

## Overview

How far can you drive from one point in 1, 2, 3 … 30 minutes? An isochrone answers one time at a time. With 30 one-minute isochrones stacked from the largest to the smallest, the map turns into a continuous drive-time surface: highways stretch the bands into long fingers, rivers, mountains and slow streets pull them in.

The Isoline API takes up to 10 ranges per request, so the sample sends three requests in parallel: 1–10, 11–20 and 21–30 minutes. It opens on Denver Union Station, Colorado. Click the map to move the starting point; hover it to see the minutes to that spot.

| Request | Ranges (seconds) | Response size | Time | Credits |
|---------|------------------|---------------|------|---------|
| 1–10 min | `60,120,…,600` | 0.5 MB | ~3 s | 2 |
| 11–20 min | `660,720,…,1200` | 1.1 MB | ~6 s | 4 |
| 21–30 min | `1260,1320,…,1800` | 3.2 MB | ~27 s | 6 |

Measured around Denver Union Station, `mode=drive`. A request with several ranges is billed by its largest range (every 5 minutes cost 1 credit), so the whole map costs 12 credits.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a236c0-d61e-7761-be28-debab0cb3762)

## Screenshot

![Drive-time map of the Denver area with 30 one-minute isochrone bands around Denver Union Station, green in the center and dark red at 30 minutes along the highways toward Boulder, Brighton, Parker and Golden](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/isoline-api/drive-time-map-one-minute-isoline-bands/screenshots/drive-time-map-one-minute-isoline-bands-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `apiKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout, legend and stats |
| `src/script.js` | Map setup, the three Isoline API requests, band colors and the hover popup |
| `src/style.css` | Panel and legend styles |

## Key Code Samples

### Request 30 One-Minute Isochrones

`type=time` takes the ranges in seconds. Up to 10 ranges fit in one request, so the 30 minutes are split into three groups sent in parallel.

```js
const groups = [[1, 10], [11, 20], [21, 30]]; // minutes

const collections = await Promise.all(groups.map(([from, to]) => {
  const ranges = [];
  for (let minute = from; minute <= to; minute++) ranges.push(minute * 60); // seconds

  return fetchIsoline(
    `https://api.geoapify.com/v1/isoline?lat=${lat}&lon=${lon}` +
    `&type=time&mode=drive&range=${ranges.join(",")}&apiKey=YOUR_API_KEY`
  );
}));
```

How it works:

- Each response is a GeoJSON FeatureCollection with one feature per range; `properties.range` holds the range in seconds.
- An isoline shows how far you get **from** the point. Driving towards it can take a little longer or shorter on one-way streets and ramps.
- The largest range counts for credits: a request with ranges up to 30 minutes costs 6 credits.

### Wait for a Long Calculation

A large isoline can take longer than the API waits. Then it answers `202` with an `id`, and the result is fetched by that `id` a bit later.

```js
async function fetchIsoline(url) {
  let response = await fetch(url);

  while (response.status === 202) {
    const pending = await response.json();
    await new Promise((resolve) => setTimeout(resolve, 2000));
    response = await fetch(`https://api.geoapify.com/v1/isoline?id=${pending.properties.id}&apiKey=YOUR_API_KEY`);
  }
  return response.json();
}
```

How it works:

- `202` comes with an empty FeatureCollection and `properties.id`.
- Getting an isoline by `id` costs 1 credit per request, so wait between the tries.

### Draw the Bands Under the Roads

The bands overlap: the 30-minute area contains the 29-minute one and so on. Sorting them from the largest to the smallest lets every smaller band cover the larger ones, and inserting the layer before the first road layer keeps the streets and labels on top.

```js
const features = collections
  .flatMap((collection) => collection.features)
  .sort((a, b) => b.properties.range - a.properties.range) // largest first
  .map((feature) => ({
    ...feature,
    properties: { minutes: feature.properties.range / 60, color: colorForMinutes(feature.properties.range / 60) },
  }));

const firstRoadLayer = map.getStyle().layers.find((layer) => layer["source-layer"] === "transportation");
map.addLayer({
  id: "isoline-bands",
  type: "fill",
  source: "isolines",
  paint: { "fill-color": ["get", "color"], "fill-opacity": 0.8 },
}, firstRoadLayer.id);
```

How it works:

- `colorForMinutes` blends between color stops at 0, 10, 15, 20, 25 and 30 minutes.
- On hover, the smallest band under the cursor is the drive time to that spot.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Isoline API](https://www.geoapify.com/isoline-api/) | Calculates reachable areas by time (isochrones) or distance (isodistances) as GeoJSON polygons. | [Isoline API docs](https://apidocs.geoapify.com/docs/isolines/) | 30 one-minute drive-time bands |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the OSM Bright Grey map style for MapLibre. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [MapLibre GL JS](https://maplibre.org/) | Renders the interactive vector map. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | Band layer under the roads, marker, popup |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Drive Time from Many Origins to One Destination](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/drive-time-many-origins-to-one-destination) | Exact drive times for named places around Denver from one Route Matrix API request |
| [Multi-Range Isochrones](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/geoapify-isoline-api-maplibre-gl-multi-range-isochrones-with-toggle-ranges) | A few isochrone ranges you can toggle on and off |
| [Radius Circle vs Drive-Distance Area](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/radius-circle-vs-drive-distance-area) | A straight-line radius against the area reachable by road |

## Useful Links

- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify pricing and credits: [https://www.geoapify.com/pricing/](https://www.geoapify.com/pricing/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
