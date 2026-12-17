# Geoapify Quickstart Examples

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](https://opensource.org/licenses/MIT)

[![Geoapify quickstart examples: radius circle vs drive-distance area, isochrones, routes, city boundaries, elevation, marker icons, EV chargers and seasonal map styles on interactive maps](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/screenshots/geoapify-quickstart-examples.jpg)](#-examples-by-category)

Ready-to-run code examples for **Geoapify Location Platform APIs**. Simple, frontend-focused demos that you can download and run immediately. Perfect for learning and prototyping.

⭐ **Star the repo** to get new examples as they're added.

## 🎯 Purpose

This repository provides **quickstart examples** for Geoapify APIs:
- ✅ **Simple & focused**: Each example demonstrates one concept
- ✅ **Ready to run**: Just open `src/index.html` in your browser
- ✅ **Well-documented**: Every example includes a README
- ✅ **SEO-friendly**: Easy to find via search engines

### How This Differs from Other Repositories

| Repository | Purpose | Complexity |
|------------|---------|------------|
| **geoapify-quickstart-examples** (this repo) | Simple source-based demos for learning | Beginner-friendly |
| [maps-api-code-samples](https://github.com/geoapify/maps-api-code-samples) | Production-ready examples with build tools | Intermediate/Advanced |

## 🚀 Quick Start

1. **Browse examples** below by category
2. **Clone or download** an example folder
3. **Open `src/index.html`** in your browser

No build tools, no server required, just double-click and run!

Note: In rare cases, browser policies or extensions can restrict `file://` access. If that happens, run a local static server and open `src/index.html` via `http://localhost`, or use your IDE's "Open with Live Server" (or similar) option.

## 📦 Examples by Category

### 🗺️ Maps (27 examples)

Map setup, tiles, visualization fundamentals, and utility demos.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [MapLibre Map Tiles Starter](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-geoapify-map-tiles-starter) | Basic MapLibre GL map with Geoapify tiles | MapLibre GL | Map Tiles |
| [MapLibre Vector Map Localization](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-vector-map-localization) | Localize vector map labels with different map styles | MapLibre GL | Map Tiles |
| [Seasonal Map Style by Date](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-seasonal-map-style-by-date) | Recolor the vector map and switch markers for Christmas, Halloween and other seasons by date | MapLibre GL | Map Tiles, Map Marker API |
| [Leaflet OSM Tiles](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-map-with-osm-map-tiles-by-geoapify) | Leaflet map with raster OSM tiles | Leaflet | Map Tiles |
| [Leaflet Priority Markers](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-priority-markers-with-geoapify-marker-icon-api) | Show multi-level priority markers with flag icons | Leaflet | Map Tiles, Map Marker API |
| [Marker Shadows and Anchors - Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-marker-icon-api-shadows-and-anchor-headers) | Place markers exactly with Icon-Anchor headers from a HEAD request, for every shadow type | Leaflet | Map Tiles, Map Marker API |
| [Marker Shadows and Anchors - MapLibre GL](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-marker-icon-api-shadows-and-anchor-headers) | Place markers exactly with Icon-Anchor headers from a HEAD request, for every shadow type | MapLibre GL | Map Tiles, Map Marker API |
| [Marker Shadows and Anchors - OpenLayers](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-marker-icon-api-shadows-and-anchor-headers) | Place markers exactly with Icon-Anchor headers from a HEAD request, for every shadow type | OpenLayers | Map Tiles, Map Marker API |
| [Custom Marker Icons with Popups - Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-custom-marker-icon-with-popup) | Marker Icon API pins placed with the Icon-* headers, with HTML popups | Leaflet | Map Tiles, Map Marker API |
| [Custom HTML Markers with Popups and Events - MapLibre GL](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-custom-html-markers-popups-and-events) | HTML markers with hover and click events, anchored with the Icon-* headers | MapLibre GL | Map Tiles, Map Marker API |
| [Custom Marker Image in a Symbol Layer - MapLibre GL](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-symbol-layer-with-custom-marker-image) | One marker image added with addImage draws every point of a symbol layer | MapLibre GL | Map Tiles, Map Marker API |
| [Leaflet Vector Tiles](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-vector-map-tiles-geoapify-maplibre-plugin) | Leaflet with vector tiles via MapLibre plugin | Leaflet | Map Tiles |
| [Understanding Map Zoom Levels](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/understanding-map-zoom-levels-and-the-xyz-tile-system) | Visual explanation of XYZ tile system | JavaScript | Map Tiles |
| [Lat/Lon to Pixels](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-geoapify-lat-lon-to-pixels-with-map-project) | Convert coordinates to screen pixels | MapLibre GL | Map Tiles |
| [Country Geometry & Projection](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-country-geometry-projection-drag) | Drag and project country boundaries | MapLibre GL | Map Tiles |
| [Leaflet First Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-first-interactive-map-with-geoapify-tiles) | Basic Leaflet map setup | Leaflet | Map Tiles |
| [OpenLayers First Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-first-interactive-map-with-geoapify-tiles) | Basic OpenLayers map setup | OpenLayers | Map Tiles |
| [OpenLayers Projection Switcher](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-geoapify-map-projection-switcher) | Reproject Geoapify Web Mercator raster tiles into global and country-specific CRSs | OpenLayers, Proj4js | Map Tiles |
| [OpenLayers Raster Base Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-raster-base-map-geoapify-tiles) | Show sharp @2x raster tiles in OpenLayers | OpenLayers | Map Tiles |
| [OpenLayers Vector Map Style Switcher](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-vector-map-style-switcher) | Switch between Geoapify vector styles in OpenLayers | OpenLayers, ol-mapbox-style | Map Tiles |
| [OpenLayers Markers with Popups](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-markers-with-popups-marker-icon-api) | Marker Icon API pins placed with the Icon-* headers, with popups | OpenLayers | Map Tiles, Map Marker API |
| [OpenLayers GeoJSON Isochrones](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-geojson-isochrones-isoline-api) | Show and style GeoJSON walking-time areas from the Isoline API | OpenLayers | Map Tiles, Isoline API |
| [OpenLayers Map Label Language Switcher](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-map-label-language-switcher) | Show vector map labels in the user's language and switch them | OpenLayers, ol-mapbox-style | Map Tiles |
| [D3 Geo Projection Explorer](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/d3-geo-projection-switcher) | Compare cylindrical, pseudocylindrical, and polyhedral world projections with a Mercator raster basemap | D3 Geo | Map Tiles |
| [Custom Markers & Popups](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-custom-markers-popups-with-geoapify-place-details) | Rich place details in popups | MapLibre GL | Places API |
| [BBox Calculator](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/bbox-width-height-calculator-in-web-mercator-maplibre-geoapify) | Calculate bounding box dimensions | MapLibre GL | Map Tiles |
| [Static Map URL Builder](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/static-map-url-builder-leaflet) | Build a Static Maps URL with markers, PNG or JPEG, copy it and preview the image | Leaflet | Static Maps, Marker Icon |

### 🚗 Routing API (13 examples)

Route calculation, visualization, and interactive routing features.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Route Visualization - Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-visualization-leaflet-styling) | Customize route appearance and markers | Leaflet | Routing API, Map Marker API |
| [Route Visualization - MapLibre](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-visualization-maplibre-gl-styling) | Route styling controls for MapLibre | MapLibre GL | Routing API, Map Marker API |
| [Multiple Routes - Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/multiple-routes-leaflet-plain) | Display multiple route alternatives | Leaflet | Routing API |
| [Multiple Routes - Leaflet + Polyline Offset](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/multiple-routes-leaflet-polylineoffset) | Offset overlapping routes | Leaflet | Routing API |
| [Multiple Routes - Leaflet + Turf](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/multiple-routes-leaflet-turf-offset) | Offset routes using Turf.js | Leaflet | Routing API |
| [Multiple Routes - MapLibre](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/multiple-routes-maplibre-gl-visualization) | Multiple routes with MapLibre GL | MapLibre GL | Routing API |
| [Waypoints Collection](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/waypoints-collection-autocomplete-map) | Collect waypoints with autocomplete & drag | Leaflet | Routing API, Geocoding API |
| [Route Drag & Edit - Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-drag-edit-leaflet) | Interactive route editing | Leaflet | Routing API |
| [Route Drag & Edit - MapLibre](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/route-drag-edit-maplibre) | Drag waypoints to recalculate route | MapLibre GL | Routing API |
| [Visualize GeoJSON Routes](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/visualizing-geojson-routes-with-leaflet-and-geoapify-routing-api) | Routes on map | Leaflet | Routing API |
| [Distance Between Two Postal Codes](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/distance-between-two-postal-codes-straight-line-and-driving) | Straight-line and driving distance between two ZIP, PIN or postcodes | MapLibre GL | Routing API, Geocoding API |
| [Walking Tour Planner](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/walking-tour-planner-leaflet) | Walking route through city sights: add stops, optimize the order, minutes per leg | Leaflet | Routing API, Geocoding API |
| [Car vs Truck Route](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/routing-api/car-vs-truck-route-leaflet) | Compare car and truck routes between two addresses, pick a truck mode, see its weight and height limits | Leaflet | Routing API, Geocoding API |

### ⏱️ Isoline API (4 examples)

Travel time and distance isolines (isochrones), including GeoJSON polygon visualization.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Multi-Range Isochrones](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/geoapify-isoline-api-maplibre-gl-multi-range-isochrones-with-toggle-ranges) | Toggle multiple isoline ranges | MapLibre GL | Isoline API |
| [Visualize GeoJSON Polygons](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/visualizing-geojson-polygons-with-leaflet-and-geoapify-isoline-api) | Isoline polygons on map | Leaflet | Isoline API |
| [Radius Circle vs Drive-Distance Area](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/radius-circle-vs-drive-distance-area) | Radius circle and isodistance for the same distance | MapLibre GL | Isoline API |
| [Drive-Time Map in 1-Minute Isoline Bands](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/isoline-api/drive-time-map-one-minute-isoline-bands) | 30 one-minute isochrone bands from three requests of 10 ranges | MapLibre GL | Isoline API, Map Tiles |

### ⛰️ Elevation API (3 examples)

Elevation lookup examples for current location, city boundaries, visible map areas, route profiles, and elevation thresholds.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [What Is My Current Elevation?](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/elevation-api/what-is-my-current-elevation-tool) | Find elevation for a browser/IP location, selected city, or current map view | MapLibre GL | Elevation API, IP Geolocation API, Boundaries API, Geometry Operations API, Map Tiles |
| [Route Elevation Profile Every N Meters](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/elevation-api/route-elevation-profile-fixed-interval) | Sample a route at a fixed interval for an evenly spaced elevation profile | MapLibre GL | Routing API, Elevation API, Map Tiles |
| [Points Above a Chosen Elevation](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/elevation-api/locations-above-elevation-threshold) | Get the elevation of many locations in one request and flag the ones above a threshold | MapLibre GL | Elevation API, Map Tiles |

### 🕐 IANA Timezones (2 examples)

IANA timezone lookup and timezone comparison examples covering UTC offsets, local times, daylight-saving states, transitions, aliases, and country associations.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [IANA Timezone and DST Explorer](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/timezones/interactive-iana-timezone-dst-explorer) | Find a timezone on a map, inspect its state at an instant, explore clock transitions, and list timezones by country | MapLibre GL, IANA Timezone Metadata | Reverse Geocoding API, Map Tiles, Map Marker API |
| [Timezone Compare: IANA Timezones, UTC Offsets, and DST](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/timezones/timezone-compare-iana-timezone-offsets-and-dst) | Compare two IANA timezones at the same instant, including local time, offset difference, DST state, aliases, and transitions | JavaScript, IANA Timezone Metadata | — |

### 📍 Places API (5 examples)

Category and name search, nearest places, and GeoJSON visualization with Places API data.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [MapLibre Restaurant Finder](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/places-api/maplibre-nearest-restaurants-with-type-markers) | Find nearby restaurants with cuisine-based Geoapify marker icons | MapLibre GL | Places API, Map Marker API, Map Tiles |
| [Places API with Dynamic Markers](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/places-api/leaflet-demo-geoapify-places-api-category-search-with-dynamic-markers) | Category search with custom markers | Leaflet | Places API |
| [Visualize GeoJSON Points](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/places-api/visualizing-geojson-points-with-leaflet-and-geoapify-places-api) | Places API results on map | Leaflet | Places API |
| [Nearest Stores of a Brand](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/places-api/maplibre-find-nearest-brand-stores-places-name-search) | Find the nearest stores of a brand by name within a chosen radius, with optional walking times | MapLibre GL | Places API, Route Matrix API, Map Tiles |
| [Nearest EV Charging Stations](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/places-api/maplibre-nearest-ev-charging-stations-connector-types) | Find the nearest EV charging stations with operators and connector types, with optional driving times | MapLibre GL | Places API, Route Matrix API, Map Tiles |

### 🌐 IP Geolocation API (2 examples)

Approximate, city-level visitor location from an IP address.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Center a Map on the Visitor's Location by IP](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/ip-geolocation-api/maplibre-center-map-on-visitor-location-by-ip) | Open a map at the visitor's approximate location, with a fallback view and a field to try another IP | MapLibre GL | IP Geolocation API, Map Tiles |
| [Pre-fill Country, Phone Code and Currency by IP](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/ip-geolocation-api/prefill-country-phone-currency-form-by-ip) | Pre-fill a checkout form from the visitor's IP; every field stays editable | JavaScript | IP Geolocation API |

### 📮 Geocoding API (6 examples)

Forward and reverse geocoding examples.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Simple Geocoding Request Playground](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/simple-geocoding-request) | Build and send geocoding requests, inspect encoded URL and JSON response | JavaScript | Geocoding API |
| [Geocode List Of Addresses With Request Rate Limiter](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/geocode-list-of-addresses-with-request-rate-limiter) | Geocode a list with throttled requests, progress tracking, and JSON/CSV export | JavaScript | Geocoding API |
| [City, Postcode, Street, Address By Coordinates](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/how-to-get-city-postcode-street-address-by-coordinates) | Reverse geocoding levels with request and JSON inspector | MapLibre GL | Geocoding API, Map Tiles |
| [Reverse Geocoding City Boundaries Size Comparison](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/reverse-geocoding-city-boundaries-size-comparison-drag) | Reverse geocode city boundaries, drag them, and compare apparent size | MapLibre GL | Geocoding API, Place Details API, Map Tiles |
| [Returned Address Can Differ Slightly From Clicked Map Point](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/why-can-returned-address-differ-slightly-from-clicked-map-point) | Compare clicked vs returned coordinates, inspect distances, and draw direct vs great-circle path | MapLibre GL | Geocoding API, Geometry Operation API, Map Tiles |
| [Same Name, Different Places: Filter and Bias](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoding-api/maplibre-same-name-different-places-filter-and-bias) | Search one place name that exists in many places and compare results with `filter` and `bias` | MapLibre GL | Geocoding API, Map Tiles |

### 📬 Postcode API (1 example)

List postcodes and ZIP codes in an area and draw their shapes.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Draw Every ZIP Code in a Circle](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/postcode-api/draw-zip-codes-in-a-circle-on-a-map) | Click the map to draw a circle and color every ZIP code area that reaches into it | MapLibre GL | Postcode API, Map Tiles |

### 📐 Geometry Operations API (3 examples)

Simplify, transform and measure GeoJSON geometries.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Simplify a City Boundary](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/simplify-city-boundary-tolerance-slider) | Simplify a city boundary with a tolerance slider and `highQuality`, vertex count and GeoJSON size before and after | MapLibre GL | Geometry Operations API, Geocoding API, Place Details API, Map Tiles |
| [Four Centers of a Polygon](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/four-polygon-centers-bbox-mean-median-center-of-mass) | Bounding box center, mean, median and center of mass of a city boundary, with a `pointsWithinPolygon` check for centers outside the city | MapLibre GL | Geometry Operations API, Geocoding API, Place Details API, Map Tiles |
| [Rotate, Scale and Move a City Outline](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/rotate-scale-move-city-outline-sliders) | Rotate and scale a city boundary around its center of mass, move it by a distance and direction, and compare the area before and after | MapLibre GL | Geometry Operations API, Geocoding API, Place Details API, Map Tiles |

### 🔢 Matrix API (3 examples)

Large route matrix processing with request splitting, sequential execution, merge, and progress/error reporting.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Calculate Driving Distance Matrix](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/calculate-driving-distance-matrix-api) | Calculate driving distances and travel times between multiple locations with address autocomplete and map-click reverse geocoding | MapLibre GL | Route Matrix API, Geocoding API, Map Marker API, Map Tiles |
| [Process Large Route Matrices with Sequential API Calls](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/calculate-big-matrices-sequential) | Split large matrix input into API-sized sub-matrices, send sequential Route Matrix requests, merge results, and export JSON | JavaScript | Route Matrix API |
| [Drive Time from Many Origins to One Destination](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/drive-time-many-origins-to-one-destination) | Drive time from up to 1,000 places to one destination in one request, dots colored by minutes, click a dot for its route | MapLibre GL | Route Matrix API, Places API, Routing API, Map Tiles |

### 🔍 Geocoder & Autocomplete (13 examples)

Address search, autocomplete, and geocoding.

| Example | Description | Library | APIs |
|---------|-------------|---------|------|
| [Leaflet Integration](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/leaflet-integration-address-search-and-markers-on-interactive-map) | Address search with map markers | Leaflet | Geocoding API |
| [MapLibre Integration](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/maplibre-gl-integration-vector-maps-and-reverse-geocoding-on-click) | Autocomplete + reverse geocoding | MapLibre GL | Geocoding API |
| [Map-Aware Autocomplete](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/maplibre-autocomplete-bias-to-map-view-and-map-area-filter) | Suggestions near the map view first, or only in this map area | MapLibre GL | Geocoding API |
| [Address Form with Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/address-form-map-combined-address-search-with-interactive-map) | Combined address form & map picker | Leaflet | Geocoding API |
| [One-Field Address Form](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/one-field-address-form-single-field-autocomplete-input) | Single-field verified address input | Autocomplete | Geocoding API |
| [Vue 3 Address Autocomplete](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/vue-address-autocomplete-component-fills-address-form) | Vue 3 component that fills an address form | Vue 3 | Geocoding API |
| [ZIP Code Autofill](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/zip-code-autofill-city-and-state-from-zip) | Type a ZIP code, city and state fill in, then check the address | Autocomplete | Geocoding API |
| [Autocomplete Type Filters](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/autocomplete-types-filter-results-by-location-type) | Filter results by location type | Autocomplete | Geocoding API |
| [Filters & Bias Demo](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/filters-bias-demonstrates-filter-and-bias-customization) | Customize filters and bias | Autocomplete | Geocoding API |
| [Events Showcase](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/events-showcase-demonstrates-available-events-and-callbacks) | Available events and callbacks | Autocomplete | Geocoding API |
| [Places List - Built-in UI](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/leaflet-built-in-places-list-category-search-with-default-ui) | Category search with default UI | Leaflet | Places API |
| [Places List - Custom UI](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/leaflet-custom-places-list-custom-ui-for-places-results) | Custom UI for places results | Leaflet | Places API |
| [Places Search - No Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geocoder-autocomplete/places-search-no-map-category-search-with-built-in-list) | Standalone category search | Autocomplete | Places API |

## 📖 Documentation

Each example folder contains:
- `src/`: Source files (editable HTML, JS, CSS)
- `README.md`: Documentation with API links

## 🔧 Development

Want to modify examples? Edit files in `src/` and refresh the browser.

## 🔗 Useful Links

- 🌐 [Geoapify Website](https://www.geoapify.com/)
- 🗺️ [Geoapify Maps API](https://www.geoapify.com/maps-api/)
- 📚 [API Documentation](https://apidocs.geoapify.com/)
- 🔑 [Get Your API Key](https://myprojects.geoapify.com/)
- ✏️ [CodePen Demos](https://codepen.io/geoapify)
- 🧑‍💻 [Advanced Examples](https://github.com/geoapify/maps-api-code-samples)

## 📝 License

MIT License - see [MIT License](https://opensource.org/licenses/MIT) for details.

## 🙋 Questions or Feedback?

- 📧 Email: info@geoapify.com
- 💬 Open an issue in this repository
