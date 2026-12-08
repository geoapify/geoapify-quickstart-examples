# OpenLayers Vector Map Style Switcher with Geoapify Styles

Show [Geoapify vector map styles](https://www.geoapify.com/map-tiles/) in OpenLayers and switch between them. The `ol-mapbox-style` library turns a `style.json` into OpenLayers layers.

## Overview

- The map opens in `osm-bright`. The selector also offers `positron`, `osm-liberty` and `dark-matter`.
- The center and zoom stay the same when the style changes.
- The attribution comes with the style.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a255cc-2b73-7dce-866c-b19df8871811)

## Screenshot

![OpenLayers vector map of Munich with a Geoapify map style selector](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-vector-map-style-switcher/screenshots/openlayers-vector-map-style-switcher-screenshot.png)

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

### 1. Switch the Map Style

Remove the layers of the previous style, then apply the new `style.json`.

```js
async function showStyle(styleId) {
  styleSelect.disabled = true; // one style at a time

  map.setLayers([]); // remove the layers of the previous style
  await apply(map, `https://maps.geoapify.com/v1/styles/${styleId}/style.json?apiKey=${yourAPIKey}`);

  styleSelect.disabled = false;
}
```

How it works:

- `map.setLayers([])` removes the old style; otherwise both styles would be drawn.
- `apply()` adds the layers of the new style to the same map.
- The selector is disabled while a style loads, so two styles never load at the same time.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides raster and vector map tiles for web maps. | [Docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | `style.json` and vector tiles of four map styles. |
| [OpenLayers](https://openlayers.org/) 10.11.0 | JavaScript library for interactive web maps. | [Docs](https://openlayers.org/en/latest/apidoc/) | Draws the map. |
| [ol-mapbox-style](https://github.com/openlayers/ol-mapbox-style) 13.11.0 | Creates OpenLayers layers from a `style.json`. | [Docs](https://openlayers.org/ol-mapbox-style/) | Applies each style with `apply()`. |

## Related Examples

| Example | Description | Link |
|---------|-------------|------|
| OpenLayers Raster Base Map | Show sharp @2x raster tiles in OpenLayers | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-raster-base-map-geoapify-tiles) |
| OpenLayers Map Label Language Switcher | Show vector map labels in the user's language and switch them | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-map-label-language-switcher) |

## Useful Links

- [Geoapify API documentation](https://apidocs.geoapify.com/)
- [How to Change the Style of a Map](https://apidocs.geoapify.com/how-to/maps/change-map-style/)
- [Geoapify My Projects: get an API key](https://myprojects.geoapify.com/)
- CodePen demo: [https://codepen.io/editor/geoapify/pen/01a255cc-2b73-7dce-866c-b19df8871811](https://codepen.io/editor/geoapify/pen/01a255cc-2b73-7dce-866c-b19df8871811)

## License

MIT
