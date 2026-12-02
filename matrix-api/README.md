# Geoapify Route Matrix API Code Examples

Use Geoapify Route Matrix API examples to calculate travel time and distance matrices between multiple origins and destinations, then display or process matrix results in browser tools.

## Overview

This folder contains browser-based JavaScript examples for route matrix calculation, large matrix splitting, and map-based source/destination selection. Each example includes source code, a screenshot, and a focused README with setup notes and code samples.

## API Resources

[![Route Matrix API](https://img.shields.io/badge/-Route%20Matrix%20API-2f6fed?style=for-the-badge)](https://www.geoapify.com/route-matrix-api/)
[![Route Matrix docs](https://img.shields.io/badge/-Route%20Matrix%20docs-2e7d32?style=for-the-badge)](https://apidocs.geoapify.com/docs/route-matrix/)
[![Route Matrix playground](https://img.shields.io/badge/-Route%20Matrix%20playground-f57c00?style=for-the-badge)](https://apidocs.geoapify.com/playground/route-matrix/)

## Live Demo

Each CodePen demo is linked from the `Live Demo` column in the code examples table.

## Code Examples

| Screenshot | Example | Description | Source Code | Live Demo |
|------------|---------|-------------|-------------|-----------|
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/matrix-api/calculate-driving-distance-matrix-api/screenshots/calculate-driving-distance-matrix-api-screenshot.png" alt="Driving distance matrix tool with MapLibre map, markers, and matrix table" width="220"> | Calculate Driving Distance Matrix with Geoapify Matrix API and MapLibre | Calculate driving distances and travel times between multiple locations, then visualize a selected source-destination pair on a map. | [Open example](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/calculate-driving-distance-matrix-api/) | [CodePen](https://codepen.io/geoapify/pen/jEyZmOg) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/matrix-api/calculate-big-matrices-sequential/screenshots/calculate-big-matrices-sequential-screenshot.png" alt="Large route matrix processor showing sequential request progress and combined results" width="220"> | Process Large Route Matrices with Sequential API Calls | Split large source/target matrices into smaller requests, send them sequentially, and merge partial responses into one result. | [Open example](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/calculate-big-matrices-sequential/) | [CodePen](https://codepen.io/editor/geoapify/pen/01a1a73f-0d62-7091-b16d-06b89abd1538) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/matrix-api/drive-time-many-origins-to-one-destination/screenshots/drive-time-many-origins-to-one-destination-screenshot.png" alt="Map of the Denver area with cities and towns as dots colored by their drive time to Denver Union Station and a drawn route" width="220"> | Drive Time from Many Origins to One Destination on a Map | Load cities, towns and neighbourhoods with the Places API, get every drive time to one destination from one Route Matrix API request, color the dots by minutes and click one for its route. | [Open example](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/matrix-api/drive-time-many-origins-to-one-destination/) | [CodePen](https://codepen.io/editor/geoapify/pen/01a236c0-c035-782a-859e-9705cf4b4632) |

## Geoapify API Key

These examples include demo Geoapify API keys for quick testing. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the example key in the relevant `src/script.js` file.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| Geoapify Route Matrix API | Calculates travel time and distance matrices for source and target locations. | [Route Matrix API docs](https://apidocs.geoapify.com/docs/route-matrix/) | [Calculate Driving Distance Matrix](./calculate-driving-distance-matrix-api/), [Process Large Route Matrices](./calculate-big-matrices-sequential/), [Drive Time from Many Origins](./drive-time-many-origins-to-one-destination/) |
| Geoapify Address Autocomplete | Collects addresses and coordinates for route matrix inputs. | [Address Autocomplete docs](https://apidocs.geoapify.com/docs/geocoding/address-autocomplete/) | [Calculate Driving Distance Matrix](./calculate-driving-distance-matrix-api/) |
| Geoapify Reverse Geocoding API | Converts map-click coordinates into address labels. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | [Calculate Driving Distance Matrix](./calculate-driving-distance-matrix-api/) |
| Geoapify Places API | Finds populated places by category to use as matrix origins. | [Places API docs](https://apidocs.geoapify.com/docs/places/) | [Drive Time from Many Origins](./drive-time-many-origins-to-one-destination/) |
| Geoapify Routing API | Draws the route of a selected origin. | [Routing API docs](https://apidocs.geoapify.com/docs/routing/) | [Drive Time from Many Origins](./drive-time-many-origins-to-one-destination/) |
| Geoapify Marker Icon API | Generates numbered map markers for source and destination points. | [Marker Icon docs](https://apidocs.geoapify.com/docs/icon/) | [Calculate Driving Distance Matrix](./calculate-driving-distance-matrix-api/) |
| Geoapify Map Tiles API | Provides map styles and tiles for MapLibre-based examples. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | [Calculate Driving Distance Matrix](./calculate-driving-distance-matrix-api/), [Drive Time from Many Origins](./drive-time-many-origins-to-one-destination/) |
| MapLibre GL JS | Renders interactive vector maps in browser examples. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | [Calculate Driving Distance Matrix](./calculate-driving-distance-matrix-api/), [Drive Time from Many Origins](./drive-time-many-origins-to-one-destination/) |
| Browser Fetch API | Sends Route Matrix API requests and reads JSON responses. | [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API) | [Process Large Route Matrices](./calculate-big-matrices-sequential/) |

## Useful Links

- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify projects and API keys: [https://myprojects.geoapify.com/](https://myprojects.geoapify.com/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)
