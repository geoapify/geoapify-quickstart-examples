# OpenLayers Raster Base Map with Geoapify Tiles

Show a sharp raster base map in OpenLayers with [Geoapify map tiles](https://www.geoapify.com/map-tiles/). The example uses double-resolution `@2x` tiles and the `XYZ` source that comes with OpenLayers.

## Overview

- The map shows Munich in the `osm-bright` style.
- `@2x` tiles are 512 × 512 px images for a 256 × 256 px tile, so labels stay sharp on high-resolution screens.
- The required attribution is always visible.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a255ca-5364-7d53-8368-e85bd45c1dc7)

## Screenshot

![OpenLayers map of Munich with Geoapify osm-bright raster tiles](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-raster-base-map-geoapify-tiles/screenshots/openlayers-raster-base-map-geoapify-tiles-screenshot.png)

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

### 1. Create the Map

Add the Geoapify tile URL as an `XYZ` source and convert the center with `fromLonLat`.

```js
new Map({
  target: "map",
  // Keep the required attribution visible instead of behind an "i" button.
  controls: defaultControls({ attributionOptions: { collapsible: false } }),
  layers: [
    new TileLayer({
      source: new XYZ({
        url: `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}@2x.png?apiKey=${yourAPIKey}`,
        tilePixelRatio: 2, // @2x tiles are 512 x 512 px images for a 256 x 256 px tile
        maxZoom: 20,
        attributions:
          'Powered by <a href="https://www.geoapify.com/" target="_blank">Geoapify</a> | <a href="https://openmaptiles.org/" target="_blank">© OpenMapTiles</a> <a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap</a> contributors'
      })
    })
  ],
  view: new View({
    // fromLonLat converts [longitude, latitude] to the map projection, EPSG:3857.
    center: fromLonLat([11.5754, 48.1372]),
    zoom: 13
  })
});
```

How it works:

- `tilePixelRatio: 2` tells OpenLayers that each image has twice the resolution of the tile.
- `fromLonLat()` converts `[longitude, latitude]` to the map projection, EPSG:3857.
- `collapsible: false` keeps the attribution open.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides raster and vector map tiles for web maps. | [Docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Raster `osm-bright` tiles. |
| [OpenLayers](https://openlayers.org/) 10.11.0 | JavaScript library for interactive web maps. | [Docs](https://openlayers.org/en/latest/apidoc/) | Draws the tiles with `TileLayer` and `XYZ`. |

## Related Examples

| Example | Description | Link |
|---------|-------------|------|
| OpenLayers Vector Map Style Switcher | Switch between Geoapify vector styles in OpenLayers | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-vector-map-style-switcher) |
| OpenLayers Markers with Popups | Marker Icon API pins placed with the Icon-* headers, with popups | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-markers-with-popups-marker-icon-api) |

## Useful Links

- [Geoapify API documentation](https://apidocs.geoapify.com/)
- [How to Choose Between MapLibre GL, Leaflet, and OpenLayers](https://apidocs.geoapify.com/how-to/maps/choose-map-library/)
- [Geoapify My Projects: get an API key](https://myprojects.geoapify.com/)
- CodePen demo: [https://codepen.io/editor/geoapify/pen/01a255ca-5364-7d53-8368-e85bd45c1dc7](https://codepen.io/editor/geoapify/pen/01a255ca-5364-7d53-8368-e85bd45c1dc7)

## License

MIT
