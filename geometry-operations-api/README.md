# Geoapify Geometry Operations API Code Examples

Use Geoapify Geometry Operations API examples to simplify, transform and measure GeoJSON geometries such as city boundaries, and show the results on a map.

## Overview

This folder contains browser-based JavaScript examples for the Geometry Operations API: one `POST` request per operation, with GeoJSON in and GeoJSON, a number or a boolean out. Each example includes source code, a screenshot, and a focused README with setup notes and code samples.

## API Resources

[![Geometry Operations API](https://img.shields.io/badge/-Geometry%20Operations%20API-2f6fed?style=for-the-badge)](https://www.geoapify.com/geometry-operations-api/)
[![Geometry Operations docs](https://img.shields.io/badge/-Geometry%20Operations%20docs-2e7d32?style=for-the-badge)](https://apidocs.geoapify.com/docs/geometry-operations/)

## Live Demo

Each CodePen demo is linked from the `Live Demo` column in the code examples table.

## Code Examples

| Screenshot | Example | Description | Source Code | Live Demo |
|------------|---------|-------------|-------------|-----------|
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/geometry-operations-api/simplify-city-boundary-tolerance-slider/screenshots/simplify-city-boundary-tolerance-slider-screenshot.png" alt="Berlin city boundary simplified from 1,025 to 122 vertices with a tolerance slider" width="220"> | Simplify a City Boundary with a Tolerance Slider | Load a city boundary, move the tolerance, switch `highQuality`, and compare vertex count and GeoJSON size before and after. | [Open example](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/simplify-city-boundary-tolerance-slider/) | [CodePen](https://codepen.io/editor/geoapify/pen/01a24fef-5321-7b67-9e8a-4eb09afe35cd) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/geometry-operations-api/four-polygon-centers-bbox-mean-median-center-of-mass/screenshots/four-polygon-centers-bbox-mean-median-center-of-mass-screenshot.png" alt="Los Angeles boundary with four centers; the center of mass falls outside the city in Beverly Hills" width="220"> | Four Centers of a Polygon: BBox, Mean, Median and Center of Mass | Compare `center`, `centerMean`, `centerMedian` and `centerOfMass` on a city boundary and check with `pointsWithinPolygon` which ones fall outside. | [Open example](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/four-polygon-centers-bbox-mean-median-center-of-mass/) | [CodePen](https://codepen.io/editor/geoapify/pen/01a250dc-4bc9-7bb9-9b33-600663475bee) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/geometry-operations-api/rotate-scale-move-city-outline-sliders/screenshots/rotate-scale-move-city-outline-sliders-screenshot.png" alt="Manhattan boundary rotated, scaled and moved 20 km east around its center of mass" width="220"> | Rotate, Scale and Move a City Outline with Sliders | Rotate and scale a city boundary around its center of mass with `transformRotate` and `transformScale`, move it with `transformTranslate`, and compare the area before and after. | [Open example](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/rotate-scale-move-city-outline-sliders/) | [CodePen](https://codepen.io/editor/geoapify/pen/01a25a8c-8ffd-75b7-b5d0-77e2b14034a8) |

## Geoapify API Key

These examples include demo Geoapify API keys for quick testing. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the example key in the relevant `src/script.js` file.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| Geoapify Geometry Operations API | Runs spatial operations on GeoJSON: simplify, rotate, scale, buffer, area, centers and more. | [Geometry Operations docs](https://apidocs.geoapify.com/docs/geometry-operations/) | [Simplify a City Boundary with a Tolerance Slider](./simplify-city-boundary-tolerance-slider/), [Four Centers of a Polygon](./four-polygon-centers-bbox-mean-median-center-of-mass/), [Rotate, Scale and Move a City Outline](./rotate-scale-move-city-outline-sliders/) |
| Geoapify Reverse Geocoding API | Finds the city at a point. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | [Simplify a City Boundary with a Tolerance Slider](./simplify-city-boundary-tolerance-slider/), [Four Centers of a Polygon](./four-polygon-centers-bbox-mean-median-center-of-mass/), [Rotate, Scale and Move a City Outline](./rotate-scale-move-city-outline-sliders/) |
| Geoapify Place Details API | Returns place geometry, such as a city boundary, by `place_id`. | [Place Details docs](https://apidocs.geoapify.com/docs/place-details/) | [Simplify a City Boundary with a Tolerance Slider](./simplify-city-boundary-tolerance-slider/), [Four Centers of a Polygon](./four-polygon-centers-bbox-mean-median-center-of-mass/), [Rotate, Scale and Move a City Outline](./rotate-scale-move-city-outline-sliders/) |
| Geoapify Map Tiles API | Provides map styles and tiles for MapLibre-based examples. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | [Simplify a City Boundary with a Tolerance Slider](./simplify-city-boundary-tolerance-slider/), [Four Centers of a Polygon](./four-polygon-centers-bbox-mean-median-center-of-mass/), [Rotate, Scale and Move a City Outline](./rotate-scale-move-city-outline-sliders/) |
| MapLibre GL JS | Renders interactive vector maps in browser examples. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | [Simplify a City Boundary with a Tolerance Slider](./simplify-city-boundary-tolerance-slider/), [Four Centers of a Polygon](./four-polygon-centers-bbox-mean-median-center-of-mass/), [Rotate, Scale and Move a City Outline](./rotate-scale-move-city-outline-sliders/) |

## Useful Links

- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify projects and API keys: [https://myprojects.geoapify.com/](https://myprojects.geoapify.com/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)
