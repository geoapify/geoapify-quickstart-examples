# Rotate, Scale and Move a City Outline with Sliders

Rotate, scale and move a GeoJSON polygon in JavaScript with the Geoapify Geometry Operations API (`transformRotate`, `transformScale`, `transformTranslate`), using a real city boundary on a MapLibre map, with the city's center of mass as the pivot and the area measured before and after.

## Overview

Drag the sliders to turn the city outline, resize it and move it by a distance in a direction. The original boundary stays on the map as a dashed line, so you can compare the two.

The example opens on Manhattan. Pick another city (Los Angeles, Paris or Berlin) or click the map to load the city at that point.

| Step | Operation | Parameters |
|------|-----------|------------|
| Pivot | `centerOfMass` | The city boundary |
| Rotate | `transformRotate` | `angle` in degrees, clockwise; `params.pivot` = the center of mass |
| Scale | `transformScale` | `factor`; `params.origin` = the center of mass |
| Move | `transformTranslate` | `distance`, `direction` (0 = north, 90 = east), `params.units: "kilometers"` |
| Measure | `area` | The original and the transformed polygon, in square meters |

Loading a city costs five Geometry Operations API requests: center of mass, area, and the first rotate, scale and area. Each slider change costs three or four: rotate, scale, move (skipped at 0 km) and area.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a25a8c-8ffd-75b7-b5d0-77e2b14034a8)

## Screenshot

![Manhattan city boundary rotated 60 degrees clockwise, scaled 1.5 times around its center of mass and moved 20 km east with the Geoapify Geometry Operations API on a MapLibre map; area 86.7 km² before and 195.1 km² after](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/geometry-operations-api/rotate-scale-move-city-outline-sliders/screenshots/rotate-scale-move-city-outline-sliders-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `apiKey` value in [`src/script.js`](./src/script.js).

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout: city list, rotation, scale, distance and direction sliders, area readout, map legend |
| `src/script.js` | Map setup, city boundary requests, the center of mass, the transform chain and the area |
| `src/style.css` | Panel, slider and legend styles |

## Key Code Samples

### Get the Pivot and the Area

After loading the city boundary (reverse geocoding with `type=city`, then Place Details by `place_id`), two requests return its center of mass and its area.

```js
async function geometryOperation(body) {
  const response = await fetch(`https://api.geoapify.com/v1/geometry/operation?apiKey=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return response.json(); // { type: "geojson" | "number", data }
}

const [centerResult, areaResult] = await Promise.all([
  geometryOperation({ operation: "centerOfMass", geometry }),
  geometryOperation({ operation: "area", polygon: geometry }),
]);
const pivot = (centerResult.data.geometry || centerResult.data).coordinates; // [lon, lat]
const area = areaResult.data; // square meters
```

How it works:

- `geometry` is the city's `Polygon` or `MultiPolygon` from Place Details.
- `centerOfMass` returns a GeoJSON Point feature; `area` returns a plain number.

### Rotate and Scale Around the Center of Mass

Both operations take the same point, so the outline turns and grows in place.

```js
const rotated = await geometryOperation({
  operation: "transformRotate",
  geometry,
  angle: 60, // degrees, clockwise
  params: { pivot },
});

const scaled = await geometryOperation({
  operation: "transformScale",
  geometry: rotated.data.geometry || rotated.data,
  factor: 1.5,
  params: { origin: pivot },
});
```

How it works:

- Without `params.pivot`, the rotation turns around the shape's centroid.
- `params.origin` also accepts `center`, `centroid`, `sw`, `se`, `nw` and `ne`.
- Scaling by 1.5 multiplies the area by 1.5² = 2.25: Manhattan goes from 86.7 km² to 195.1 km².

### Move by a Distance and a Direction

`transformTranslate` moves the whole shape. The direction is a bearing: 0 is north, 90 is east.

```js
const moved = await geometryOperation({
  operation: "transformTranslate",
  geometry: scaled.data.geometry || scaled.data,
  distance: 20,
  direction: 90,
  params: { units: "kilometers" },
});
const result = moved.data.geometry || moved.data;
```

How it works:

- The center of mass moves by exactly the given distance; tested at 10 and 25 km.
- The outline keeps its size in degrees, so moving it north or south changes its area a little: 25 km north makes Manhattan about 0.3% smaller.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Geometry Operations API](https://www.geoapify.com/geometry-operations-api/) | Runs spatial operations on GeoJSON, including transformations, centers and area. | [Geometry Operations docs](https://apidocs.geoapify.com/docs/geometry-operations/) | Center of mass, rotate, scale, move and area |
| [Geoapify Reverse Geocoding API](https://www.geoapify.com/reverse-geocoding-api/) | Finds the city at a point. | [Reverse geocoding docs](https://apidocs.geoapify.com/docs/geocoding/reverse-geocoding/) | City at the clicked point |
| [Geoapify Place Details API](https://www.geoapify.com/place-details-api/) | Returns place details and geometry by `place_id`. | [Place Details docs](https://apidocs.geoapify.com/docs/place-details/) | City boundary polygon |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the Positron map style for MapLibre. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Base map |
| [MapLibre GL JS](https://maplibre.org/) | Renders the interactive vector map. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | Original and transformed outlines, pivot |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Four Centers of a Polygon: BBox, Mean, Median and Center of Mass](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/four-polygon-centers-bbox-mean-median-center-of-mass) | Explains the center of mass used here as the pivot, and the other centers |
| [Simplify a City Boundary with a Tolerance Slider](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/geometry-operations-api/simplify-city-boundary-tolerance-slider) | Loads city boundaries the same way and runs another Geometry Operations API operation on them |

## Useful Links

- Tutorial on dev.to: [What If Manhattan Ran East–West? Rotate, Scale and Move GeoJSON in JS](https://dev.to/geoapify-maps-api/what-if-manhattan-ran-east-west-rotate-scale-and-move-geojson-in-js-36l4)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geometry Operations API docs: [https://apidocs.geoapify.com/docs/geometry-operations/](https://apidocs.geoapify.com/docs/geometry-operations/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
