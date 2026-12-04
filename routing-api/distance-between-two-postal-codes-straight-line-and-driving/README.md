# Distance Between Two Postal Codes: Straight-Line and Driving

Calculate the distance between two postal codes (US ZIP codes, India PIN codes, UK or German postcodes) in JavaScript: the straight-line distance from the Geoapify Geocoding API and the driving distance and time from the Geoapify Routing API, with both points and the route on a MapLibre map.

## Overview

How far is ZIP code 10001 from 19107? This example turns each postal code into a point with one Geocoding API request, calculates the straight-line ("as the crow flies") distance between the two points with the haversine formula, and asks the Routing API for the driving route. The map shows markers A and B, the straight line dashed and the road route in blue. The panel shows both distances in kilometers and miles, the driving time, and how much longer the road is than the straight line.

Pick a country to load an example pair, or type any two postal codes and press **Calculate distance**.

| Example pair | Straight line | Driving distance | Driving time |
|--------------|---------------|------------------|--------------|
| US: 10001 New York → 19107 Philadelphia | 132.6 km | 154.1 km | 1 h 44 min |
| India: 110001 New Delhi → 122001 Gurgaon | 25.2 km | 30.2 km | 28 min |
| UK: SW1A 1AA London → M1 1AE Manchester | 261.9 km | 321.7 km | 3 h 15 min |
| Germany: 10115 Berlin → 20095 Hamburg | 253.0 km | 289.6 km | 2 h 55 min |

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a23c3e-34f7-75ba-8f58-f15937537cc5)

## Screenshot

![Map of New Jersey with a green marker at ZIP code 10001 in New York and a red marker at 19107 in Philadelphia, a dashed straight line and a blue driving route between them, and a panel showing 132.6 km straight line, 154.1 km driving distance and 1 h 44 min driving time](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/routing-api/distance-between-two-postal-codes-straight-line-and-driving/screenshots/distance-between-two-postal-codes-straight-line-and-driving-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `apiKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout, country selector, postal code inputs and results panel |
| `src/script.js` | Map setup, Geocoding and Routing API requests, straight-line distance, map layers and results |
| `src/style.css` | Panel, form and results styles |

## Key Code Samples

### Turn a Postal Code into a Point

A structured Geocoding API request with only `postcode` set finds the postal code itself. `filter=countrycode:` keeps the search in one country, because the same code can exist in several countries.

```js
async function geocodePostcode(postcode, country) {
  const params = new URLSearchParams({
    postcode, // structured input: the postal code alone
    type: "postcode", // return the postal code itself, not an address in it
    filter: `countrycode:${country}`, // "us", "in", "gb", "de", ...
    limit: 1,
    format: "json",
    apiKey: "YOUR_API_KEY",
  });
  const response = await fetch(`https://api.geoapify.com/v1/geocode/search?${params}`);
  const data = await response.json();
  return data.results[0]; // { lat, lon, formatted, city, ... } or undefined
}
```

How it works:

- `postcode` is a structured input parameter: don't combine it with `text`.
- `type=postcode` asks for a postal code result instead of a street or address inside it.
- Without the country filter, `10001` can match a postcode in another country first.
- An empty `results` array means the postal code wasn't found; the sample shows a message instead of a route.

### Straight-Line Distance

The straight-line distance needs no API request: the haversine formula calculates the great-circle distance between the two points.

```js
function haversineDistance(a, b) {
  const R = 6371008.8; // mean Earth radius, m
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h)); // meters
}
```

How it works:

- A postal code covers an area, so the distance is measured between the two postal code points the Geocoding API returns, not between specific addresses.
- The result is in meters; divide by 1000 for kilometers or by 1609.344 for miles.

### Driving Distance and Time

The Routing API takes the two points as `waypoints` and returns the route as GeoJSON with its distance and time.

```js
async function getRoute(from, to) {
  const params = new URLSearchParams({
    waypoints: `${from.lat},${from.lon}|${to.lat},${to.lon}`, // lat,lon pairs
    mode: "drive",
    apiKey: "YOUR_API_KEY",
  });
  const response = await fetch(`https://api.geoapify.com/v1/routing?${params}`);
  return response.json(); // GeoJSON FeatureCollection
}

const route = await getRoute(from, to);
const { distance, time } = route.features[0].properties; // meters, seconds
map.getSource("route").setData(route.features[0]);
```

How it works:

- `waypoints` lists `lat,lon` pairs separated by `|`. Note the order: latitude first.
- `properties.distance` is in meters and `properties.time` in seconds. Set `units=imperial` to get the distance in miles.
- The route geometry can be added to a MapLibre GeoJSON source as it is.
- On a new request, the sample ignores responses that arrive after a newer one started.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Geocoding API](https://www.geoapify.com/geocoding-api/) | Converts addresses and postal codes to coordinates. | [Geocoding API docs](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/) | Postal code → point |
| [Geoapify Routing API](https://www.geoapify.com/routing-api/) | Calculates routes, distance and travel time between waypoints. | [Routing API docs](https://apidocs.geoapify.com/docs/routing/) | Driving route, distance and time |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the OSM Bright map style for MapLibre. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [MapLibre GL JS](https://maplibre.org/) | Renders the interactive vector map. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | Route and straight-line layers, markers |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Draw Every ZIP Code in a Circle on a Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/postcode-api/draw-zip-codes-in-a-circle-on-a-map) | Lists and draws the ZIP code areas around a point |
| [Radius Circle vs Drive-Distance Area](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/radius-circle-vs-drive-distance-area) | The same straight-line vs road comparison, as areas |
| [Drive Time from Many Origins to One Destination](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/drive-time-many-origins-to-one-destination) | Driving times for many pairs in one Route Matrix request |
| [Route Visualization with MapLibre GL Styling Controls](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-visualization-maplibre-gl-styling) | More ways to style a route line in MapLibre |

## Useful Links

- Tutorial on dev.to: [3.6 km Apart, 7.8 km by Car: Distance Between Two Postal Codes in JavaScript](https://dev.to/geoapify-maps-api/36-km-apart-78-km-by-car-distance-between-two-postal-codes-in-javascript-56cb)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify pricing and credits: [https://www.geoapify.com/pricing/](https://www.geoapify.com/pricing/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
