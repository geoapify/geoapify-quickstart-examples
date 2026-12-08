# OpenLayers GeoJSON Layer with Geoapify Isochrones

Load GeoJSON into OpenLayers and style it by its properties. The data comes from the [Geoapify Isoline API](https://www.geoapify.com/isoline-api/): the areas within a 5, 10 and 15 minute walk of Marienplatz in Munich.

## Overview

- One Isoline API request with `range=300,600,900` returns a GeoJSON `FeatureCollection` with one feature per range.
- Each area is colored by its `range` property.
- The map zooms to the data.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a255cc-6370-7ddd-a297-73f21cdb7522)

## Screenshot

![OpenLayers map of Munich with 5, 10 and 15 minute walking areas around Marienplatz](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-geojson-isochrones-isoline-api/screenshots/openlayers-geojson-isochrones-isoline-api-screenshot.png)

## Quick Start

The example uses JavaScript modules, which browsers don't load from `file://`. Start a local server in the example folder:

```bash
npx serve src
```

Then open the address that the command prints. No build step is required.

## Geoapify API Key

This example includes a demo API key for quick preview. For your own projects, create a free Geoapify account and generate an API key in [Geoapify My Projects](https://myprojects.geoapify.com/).

After creating a key:

1. Open [`src/script.js`](./src/script.js).
2. Replace the value of `yourAPIKey` with your API key.
3. Refresh the page.

## Code Samples

The imports are at the top of [`src/script.js`](./src/script.js). The import map in [`src/index.html`](./src/index.html) tells the browser where to load the libraries from.

### 1. Read the GeoJSON

Request the areas and convert them to the map projection.

```js
const response = await fetch(isolineUrl);
const geojson = await response.json();

const source = new VectorSource({
  // GeoJSON is in longitude and latitude; featureProjection converts it to the map projection.
  features: new GeoJSON().readFeatures(geojson, { featureProjection: "EPSG:3857" })
});
```

How it works:

- GeoJSON uses longitude and latitude. `featureProjection` converts the coordinates to EPSG:3857.
- The ranges are in seconds because the request uses `type=time`.

### 2. Style the Areas by a Property

Return a style for each feature from its `range`.

```js
const colors = { 300: "#1a9850", 600: "#f9a825", 900: "#d73027" };

function getAreaStyle(feature) {
  const range = feature.get("range");

  return new Style({
    stroke: new Stroke({ color: colors[range], width: 2 }),
    fill: new Fill({ color: `${colors[range]}40` }), // 40 = about 25% opacity
    zIndex: -range // smaller areas on top
  });
}
```

How it works:

- The `40` suffix gives a six-digit color about 25% opacity.
- A negative `zIndex` draws smaller areas above larger ones.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Isoline API](https://www.geoapify.com/isoline-api/) | Calculates the area reachable within a time or distance. | [Docs](https://apidocs.geoapify.com/docs/isolines/) | Walking areas for 5, 10 and 15 minutes as GeoJSON. |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides raster and vector map tiles for web maps. | [Docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Raster `positron` tiles. |
| [OpenLayers](https://openlayers.org/) 10.11.0 | JavaScript library for interactive web maps. | [Docs](https://openlayers.org/en/latest/apidoc/) | Reads the GeoJSON and draws it in a `VectorLayer`. |

## Related Examples

| Example | Description | Link |
|---------|-------------|------|
| OpenLayers Raster Base Map | Show sharp @2x raster tiles in OpenLayers | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-raster-base-map-geoapify-tiles) |
| OpenLayers Markers with Popups | Marker Icon API pins placed with the Icon-* headers, with popups | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-markers-with-popups-marker-icon-api) |

## Useful Links

- [Geoapify API documentation](https://apidocs.geoapify.com/)
- [How to Style GeoJSON Lines and Polygons](https://apidocs.geoapify.com/how-to/maps/style-geojson/)
- [Geoapify My Projects: get an API key](https://myprojects.geoapify.com/)
- CodePen demo: [https://codepen.io/editor/geoapify/pen/01a255cc-6370-7ddd-a297-73f21cdb7522](https://codepen.io/editor/geoapify/pen/01a255cc-6370-7ddd-a297-73f21cdb7522)

## License

MIT
