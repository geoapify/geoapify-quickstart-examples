# Car vs Truck Route on a Leaflet Map: Pick a Truck Mode, See Its Weight and Height Limits

Compare a car route and a truck route between the same two points in JavaScript: search the addresses or click the map, pick one of the six truck modes of the Geoapify Routing API, and see the mode's documented weight and height limits next to both routes on a Leaflet map.

## Overview

The example starts in Connecticut, from Greenwich to Trumbull. Cars can take the Merritt Parkway (CT 15), where commercial vehicles are not allowed, so every truck mode takes I-95 along the coast instead:

| Mode | Route | Distance | Time |
|------|-------|----------|------|
| `drive` | Merritt Parkway (CT 15) | 30.7 mi | 38 min |
| `truck` (and the other truck modes) | I-95 | 33.9 mi | 42 min |

Set A and B in three ways:

- type an address in the A or B field (Geoapify Geocoder Autocomplete);
- click the map: the first click sets A, the next one B, then A again;
- drag the A or B marker.

Every change of A or B calculates both routes again; a clicked or dragged point gets its address from the Reverse Geocoding API. Changing the truck mode calculates only the truck route again.

The Routing API has no height or weight request parameters. Each mode stands for a vehicle class with fixed, documented limits, so you choose the first mode whose limits cover your vehicle:

| Mode | Max weight | Max height | Vehicle |
|------|------------|------------|---------|
| `drive` | 3.5 t | 1.6 m | Passenger car |
| `light_truck` | 3.5 t | 3.2 m | Light truck, for example a small delivery truck or camping car |
| `medium_truck` | 7.5 t | 4.1 m | Medium-size truck |
| `truck` | 22 t | 4.1 m | Truck |
| `heavy_truck` | 40 t | 4.1 m | Heavy truck |
| `truck_dangerous_goods` | 22 t | 4.1 m | Truck carrying dangerous goods |
| `long_truck` | 22 t | 4.1 m | Long truck, up to 34 m long |

Restrictions come from map data, which can be incomplete or older than the sign on the road, so drivers must always follow posted signs.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a279c8-bdce-7397-92d7-2b761d96195f)

## Screenshot

![Leaflet map of Connecticut between Greenwich and Trumbull with a dashed blue car route along the Merritt Parkway, 30.7 mi and 38 min, and an orange truck route along I-95 on the coast, 33.9 mi and 42 min, and a side panel with address fields for A and B, the truck mode picker with its 22 t and 4.1 m limits, and the difference of 3.2 mi and 4 min](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/routing-api/car-vs-truck-route-leaflet/screenshots/car-vs-truck-route-leaflet-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `yourAPIKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout: A and B address fields, truck mode picker, limits box, results |
| `src/script.js` | Map setup, address search, map clicks and marker drags, Routing and Reverse Geocoding API requests, limits and difference |
| `src/style.css` | Panel, address field, limits box and result styles |

## Key Code Samples

### Request the Same Route with Two Modes

The car route and the truck route use the same waypoints. Only `mode` changes.

```js
function fetchRoute(mode) {
  const waypoints = `${points.A.lat},${points.A.lon}|${points.B.lat},${points.B.lon}`;
  const url = `https://api.geoapify.com/v1/routing?waypoints=${waypoints}&mode=${mode}&units=imperial&apiKey=YOUR_API_KEY`;

  return fetch(url).then((res) => res.json());
}

const [car, truck] = await Promise.all([
  fetchRoute("drive"),
  fetchRoute("heavy_truck") // light_truck, medium_truck, truck, heavy_truck, truck_dangerous_goods, long_truck
]);

const { distance, time } = truck.features[0].properties; // miles (units=imperial), seconds
```

How it works:

- `waypoints` lists `lat,lon` pairs separated by `|`, latitude first.
- The response is GeoJSON by default: `features[0].properties` holds `distance` and `time`, `features[0].geometry` the route line.
- With `units=imperial`, `distance` is in miles. `time` is always in seconds.
- Each request is one route, so comparing two modes is two requests.

### Draw Both Routes on the Map

Leaflet draws the GeoJSON response directly. The dashed car route stays on top of the wider truck route, so both are visible where they share the road.

```js
const carLayer = L.geoJSON(car, { style: { color: "#1565c0", weight: 4, dashArray: "8 8" } }).addTo(map);
const truckLayer = L.geoJSON(truck, { style: { color: "#ef6c00", weight: 7, opacity: 0.85 } }).addTo(map);
carLayer.bringToFront();

map.fitBounds(L.featureGroup([carLayer, truckLayer]).getBounds(), { padding: [60, 60] });
```

### Set A and B with Address Search

The Geoapify Geocoder Autocomplete library adds an address field. A selected address moves the point, and both routes are calculated again.

```js
const ac = new autocomplete.GeocoderAutocomplete(
  document.getElementById("autocomplete-A"),
  "YOUR_API_KEY",
  { placeholder: "Enter an address for A" }
);

ac.on("select", (location) => {
  if (!location) return; // the field was cleared
  movePoint("A", location.properties.lat, location.properties.lon);
});

// Suggest addresses near the visible part of the map first
map.on("moveend", () => {
  const center = map.getCenter();
  ac.addBiasByProximity({ lat: center.lat, lon: center.lng });
});
```

### Show the Limits of the Selected Mode

The limits are in metric tons and meters, as in the Routing API documentation. The example shows US units next to them.

```js
const MODE_LIMITS = {
  light_truck: { weight: 3.5, height: 3.2 },
  medium_truck: { weight: 7.5, height: 4.1 },
  truck: { weight: 22, height: 4.1 },
  heavy_truck: { weight: 40, height: 4.1 }
  // truck_dangerous_goods and long_truck: 22 t, 4.1 m
};

const limits = MODE_LIMITS["truck"];
const pounds = Math.round((limits.weight * 1000) / 0.45359237); // 22 t → 48,502 lb
const inches = Math.floor(limits.height / 0.0254); // 4.1 m → 161 in = 13 ft 5 in
```

How it works:

- Compare your vehicle with the limits before rounding, and take the first mode whose weight and height limits both cover it.
- A vehicle above 40 t or 4.1 m is outside the documented limits of every mode.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Routing API](https://www.geoapify.com/routing-api/) | Calculates routes, distance and travel time for cars, trucks and other travel modes. | [Routing API docs](https://apidocs.geoapify.com/docs/routing/) | Car and truck routes |
| [Geoapify Geocoder Autocomplete](https://www.npmjs.com/package/@geoapify/geocoder-autocomplete) | Address autocomplete field for the Geoapify Geocoding API. | [Geocoder Autocomplete docs](https://apidocs.geoapify.com/docs/geocoding/address-autocomplete/) | A and B address search |
| [Geoapify Reverse Geocoding API](https://www.geoapify.com/reverse-geocoding-api/) | Converts coordinates to an address. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | Addresses of clicked and dragged points |
| [Geoapify Marker Icon API](https://www.geoapify.com/map-marker-icon-api/) | Generates map marker images. | [Marker Icon docs](https://apidocs.geoapify.com/docs/icon/) | A and B markers |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the OSM Bright map style. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [Leaflet](https://leafletjs.com/) | Renders the interactive raster-tile map. | [Leaflet docs](https://leafletjs.com/reference.html) | Map, routes, draggable markers |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Multiple Routes with Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/multiple-routes-leaflet-plain) | Several routes on one Leaflet map |
| [Waypoints Collection with Autocomplete and Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/waypoints-collection-autocomplete-map) | Collect more waypoints with address autocomplete and map clicks |
| [Route Drag Edit with Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-drag-edit-leaflet) | Change a route by dragging markers and via points |
| [Walking Tour Planner](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/walking-tour-planner-leaflet) | Another travel mode: a walking route with minutes per leg |

## Useful Links

- Tutorial on dev.to: [Cars Take the Parkway, Trucks Can't: Compare Car and Truck Routes in JavaScript](https://dev.to/geoapify-maps-api/cars-take-the-parkway-trucks-cant-compare-car-and-truck-routes-in-javascript-3o8e)
- How to choose a truck routing mode by vehicle height and weight: [apidocs.geoapify.com/how-to/routing/choose-truck-routing-mode/](https://apidocs.geoapify.com/how-to/routing/choose-truck-routing-mode/)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify pricing and credits: [https://www.geoapify.com/pricing/](https://www.geoapify.com/pricing/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
