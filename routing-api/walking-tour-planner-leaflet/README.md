# Walking Tour Planner on a Leaflet Map: Add Stops, Optimize the Order, Minutes per Leg

Plan a walking tour route through city sights in JavaScript: click a Leaflet map to add stops, build a walking route with the Geoapify Routing API (`mode=walk`), let the API optimize the order of the stops, and show the walking minutes and miles for every leg.

## Overview

The example starts with six sights along the National Mall in Washington, DC, with the middle stops deliberately out of order. Press **Build a route** and the walk zigzags back and forth: 6.18 mi and 149 min. Tick **Optimize stop order** and build again: the Routing API reorders the middle stops, keeps the first and last in place, and the same six sights take 2.79 mi and 68 min.

| Stops | Walking distance | Walking time |
|-------|------------------|--------------|
| In the given order | 6.18 mi | 149 min |
| With `optimize_stops=true` | 2.79 mi | 68 min |

Click the map to add a stop: the Reverse Geocoding API gives it a name, such as "Municipal Fish Market at The Wharf". Remove a stop with ×. Click a leg in the list, or on the map, to highlight it and zoom to it.

The times are walking times between stops; time spent at each sight is not included.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a27521-f6bf-7f1c-9f74-14fd943795d4)

## Screenshot

![Leaflet map of the National Mall in Washington, DC with a green walking route through six numbered stops from the Lincoln Memorial to the United States Capitol, and a side panel listing the stops in optimized order with walking minutes and miles per leg, 2.79 mi and 68 min in total](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/routing-api/walking-tour-planner-leaflet/screenshots/walking-tour-planner-leaflet-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `yourAPIKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout: stop list, "Optimize stop order" option, "Build a route" button |
| `src/script.js` | Map setup, adding and removing stops, Routing and Reverse Geocoding API requests, leg list and highlighting |
| `src/style.css` | Panel, stop list and button styles |

## Key Code Samples

### Build a Walking Route Through the Stops

One Routing API request takes every stop as a waypoint. `mode=walk` routes on footpaths and pedestrian ways, `units=imperial` returns distances in miles, and `optimize_stops=true` lets the API choose the order of the middle stops.

```js
const waypoints = stops.map((s) => `${s.lat},${s.lon}`).join("|");

const params = new URLSearchParams({
  waypoints, // lat,lon pairs separated by "|"
  mode: "walk",
  units: "imperial", // distances in miles
  optimize_stops: optimize, // true: reorder the middle stops
  apiKey: "YOUR_API_KEY",
});

const response = await fetch(`https://api.geoapify.com/v1/routing?${params}`);
const feature = (await response.json()).features[0];
const { distance, time, legs } = feature.properties; // miles, seconds, one leg per pair of stops
```

How it works:

- `waypoints` lists `lat,lon` pairs separated by `|`, latitude first.
- With `units=imperial`, `distance` is in miles. `time` is always in seconds.
- `legs` has one entry per pair of consecutive stops: 6 stops give 5 legs, each with its own `distance` and `time`.
- `optimize_stops=true` keeps the first and last waypoints fixed and only reorders the ones in between.

### Put the Stops in the Optimized Order

With `optimize_stops=true`, the response lists the waypoints in the order they are visited. `original_index` points back to the position of each waypoint in the request, so the sample reorders its own stop list (with the names) to match.

```js
stops = feature.properties.waypoints.map((wp) => stops[wp.original_index]);
```

How it works:

- `properties.waypoints` is in visit order; `original_index` is the waypoint's index in the request.
- After reordering, `stops[i]` and `legs[i]` line up: leg `i` goes from `stops[i]` to `stops[i + 1]`.
- Without optimization, the order stays the same and the line changes nothing.

### Draw Each Leg Separately

The route geometry is a `MultiLineString` with one line per leg, so each leg can be its own Leaflet polyline that can be highlighted on its own.

```js
const legLayers = feature.geometry.coordinates.map((line, index) => {
  const latLngs = line.map(([lon, lat]) => [lat, lon]); // GeoJSON is lon,lat; Leaflet wants lat,lng
  return L.polyline(latLngs, { color: "#2e7d32", weight: 6 })
    .on("click", () => selectLeg(index))
    .addTo(map);
});
```

How it works:

- `geometry.coordinates[i]` is the line of leg `i`, matching `properties.legs[i]`.
- `selectLeg()` in the full example colors the chosen leg orange, fades the others, and zooms to it.

### Add a Stop with a Map Click

A map click adds a stop at the clicked point. The Reverse Geocoding API turns the coordinates into a name for the list.

```js
map.on("click", async (e) => {
  const stop = { name: "New stop", lat: e.latlng.lat, lon: e.latlng.lng };
  stops.push(stop);

  const url = `https://api.geoapify.com/v1/geocode/reverse?lat=${stop.lat}&lon=${stop.lon}&format=json&apiKey=YOUR_API_KEY`;
  const place = (await (await fetch(url)).json()).results[0];
  if (place) stop.name = place.name || place.address_line1;
});
```

How it works:

- The new stop goes to the end of the list, so it becomes the fixed last stop when the order is optimized.
- `name` is set for named places (museums, memorials); for a plain address, `address_line1` is used.
- Any added or removed stop clears the old route, and **Build a route** calculates a new one.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Routing API](https://www.geoapify.com/routing-api/) | Calculates routes, distance and travel time between waypoints, optionally optimizing the stop order. | [Routing API docs](https://apidocs.geoapify.com/docs/routing/) | Walking route, minutes and miles per leg, stop order |
| [Geoapify Reverse Geocoding API](https://www.geoapify.com/reverse-geocoding-api/) | Converts coordinates to an address or place name. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | Names for stops added with a map click |
| [Geoapify Marker Icon API](https://www.geoapify.com/map-marker-icon-api/) | Generates map marker images. | [Marker Icon docs](https://apidocs.geoapify.com/docs/icon/) | Numbered stop markers |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the OSM Bright map style. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [Leaflet](https://leafletjs.com/) | Renders the interactive raster-tile map. | [Leaflet docs](https://leafletjs.com/reference.html) | Map, route legs, markers |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Route Visualization with Leaflet Styling Controls](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-visualization-leaflet-styling) | More ways to style a route line and markers in Leaflet |
| [Waypoints Collection with Autocomplete and Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/waypoints-collection-autocomplete-map) | Collect waypoints with address autocomplete and map clicks |
| [Route Drag Edit with Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-drag-edit-leaflet) | Change a route by dragging markers and via points |
| [Visualizing GeoJSON Routes with Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/visualizing-geojson-routes-with-leaflet-and-geoapify-routing-api) | Route summary and turn-by-turn instructions on a Leaflet map |

## Useful Links

- Tutorial on dev.to: [Same Six Sights, Half the Walk: A Walking Tour Planner in JavaScript](https://dev.to/geoapify-maps-api/same-six-sights-half-the-walk-a-walking-tour-planner-in-javascript-3edc)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify pricing and credits: [https://www.geoapify.com/pricing/](https://www.geoapify.com/pricing/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
