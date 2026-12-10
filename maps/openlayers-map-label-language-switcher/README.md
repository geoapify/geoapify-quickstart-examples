# OpenLayers Map Label Language Switcher with Geoapify Vector Tiles

Show OpenLayers map labels in the user's language. [Geoapify vector tiles](https://www.geoapify.com/map-tiles/) contain place names in many languages, and the example switches between English, German, French, Italian and Japanese.

## Overview

- The map opens in the first browser language that it offers, otherwise in English.
- Switching the language redraws the labels without loading new tiles.
- A place without a translation keeps its Latin or local name.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a255cc-7ac5-75d9-af4f-770166e7ce66)

## Screenshot

![OpenLayers map of the Alps with a map language selector](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-map-label-language-switcher/screenshots/openlayers-map-label-language-switcher-screenshot.png)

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

### 1. Change the Label Layers

Find the layers that draw names and replace their `text-field`.

```js
// True for layers that draw names; false for road numbers and icons.
function showsName(layer) {
  return layer.type === "symbol" && JSON.stringify(layer.layout?.["text-field"] ?? "").includes("name");
}

function localizeLayer(layer, language) {
  if (!showsName(layer)) return layer;

  return {
    ...layer,
    layout: {
      ...layer.layout,
      "text-field": ["coalesce", ["get", `name:${language}`], ["get", "name:latin"], ["get", "name"]]
    }
  };
}
```

How it works:

- `coalesce` returns the first field that has a value: the translation, the Latin name, or the local name.
- Road numbers use `{ref}`, so they stay unchanged.

### 2. Open the Map in the User's Language

Change the style before it is applied, so the map never shows other labels first.

```js
const response = await fetch(`https://maps.geoapify.com/v1/styles/osm-bright/style.json?apiKey=${yourAPIKey}`);
const style = await response.json();
style.layers = style.layers.map((layer) => localizeLayer(layer, languageSelect.value));
await apply(map, style);
```

How it works:

- `languageSelect` is the language selector; its value is set from `navigator.languages`.

### 3. Switch the Language

Update the label layers of the current map.

```js
languageSelect.addEventListener("change", () => {
  map.get("mapbox-style").layers
    .filter(showsName)
    .forEach((layer) => updateMapboxLayer(map, localizeLayer(layer, languageSelect.value)));
});
```

How it works:

- `ol-mapbox-style` keeps the applied style in the `mapbox-style` property of the map.
- `updateMapboxLayer()` replaces a layer and redraws it.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides raster and vector map tiles for web maps. | [Docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | `osm-bright` `style.json` and vector tiles with translated names. |
| [OpenLayers](https://openlayers.org/) 10.11.0 | JavaScript library for interactive web maps. | [Docs](https://openlayers.org/en/latest/apidoc/) | Draws the map. |
| [ol-mapbox-style](https://github.com/openlayers/ol-mapbox-style) 13.11.0 | Creates OpenLayers layers from a `style.json`. | [Docs](https://openlayers.org/ol-mapbox-style/) | Applies the style and updates the label layers. |

## Related Examples

| Example | Description | Link |
|---------|-------------|------|
| OpenLayers Vector Map Style Switcher | Switch between Geoapify vector styles in OpenLayers | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-vector-map-style-switcher) |
| MapLibre Vector Map Localization | Localize vector map labels with MapLibre GL | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/maplibre-vector-map-localization) |

## Useful Links

- [Geoapify API documentation](https://apidocs.geoapify.com/)
- [How to Show OpenLayers Labels in Your Users' Language](https://apidocs.geoapify.com/how-to/maps/localize-map-openlayers/)
- [Geoapify My Projects: get an API key](https://myprojects.geoapify.com/)
- Tutorial on dev.to: [One Map Tile, Five Names for Geneva: Translate OpenLayers Labels in JS](https://dev.to/geoapify-maps-api/one-map-tile-five-names-for-geneva-translate-openlayers-labels-in-js-3hfm)
- CodePen demo: [https://codepen.io/editor/geoapify/pen/01a255cc-7ac5-75d9-af4f-770166e7ce66](https://codepen.io/editor/geoapify/pen/01a255cc-7ac5-75d9-af4f-770166e7ce66)

## License

MIT
