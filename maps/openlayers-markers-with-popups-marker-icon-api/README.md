# OpenLayers Markers with Popups and Geoapify Marker Icons

Add custom markers with popups to an OpenLayers map. The [Geoapify Marker Icon API](https://www.geoapify.com/map-marker-icon-api/) draws the pin and returns its size and anchor in response headers.

## Overview

- Three landmarks in Rome share one marker image.
- The marker is requested once. The `Icon-*` headers give its display size and the position of the pin tip.
- A click on a marker opens a popup with the place name; a click on the empty map closes it.

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a255cc-4daf-7dd6-932c-dba0bb923164)

## Screenshot

![OpenLayers map of Rome with three Geoapify pin markers and an open popup](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-markers-with-popups-marker-icon-api/screenshots/openlayers-markers-with-popups-marker-icon-api-screenshot.png)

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

### 1. Load the Marker and Its Anchor

Request the image with `fetch()` and read the layout from the same response.

```js
async function loadMarker() {
  const params = new URLSearchParams({
    type: "awesome",
    icon: "landmark",
    color: "#d81b60",
    contentColor: "#ffffff",
    noWhiteCircle: "true",
    size: "48",
    contentSize: "20",
    scaleFactor: "2",
    apiKey: yourAPIKey
  });
  const response = await fetch(`https://api.geoapify.com/v2/icon?${params}`);
  const header = (name) => Number(response.headers.get(name));

  return {
    width: header("Icon-Width"),
    height: header("Icon-Height"),
    anchorX: header("Icon-Anchor-X"),
    anchorY: header("Icon-Anchor-Y"),
    imageUrl: URL.createObjectURL(await response.blob())
  };
}
```

How it works:

- The headers are in CSS pixels, so `scaleFactor=2` gives a sharp image without changing the display size.
- `URLSearchParams` encodes `#` in colors as `%23`.
- The image is reused through a local blob URL.

### 2. Place the Markers

Use the headers as the size and anchor of one shared `Icon` style.

```js
const markerLayer = new VectorLayer({
  source: markerSource,
  style: new Style({
    image: new Icon({
      src: marker.imageUrl,
      width: marker.width,
      height: marker.height,
      // The anchor is a fraction of the image size: this puts the pin tip on the location.
      anchor: [marker.anchorX / marker.width, marker.anchorY / marker.height]
    })
  })
});
```

How it works:

- The `Icon` anchor is a fraction of the image size, so the header values are divided by the width and height.
- All features use the same style object.

### 3. Show a Popup

Move one `Overlay` to the clicked marker.

```js
function showPopup(feature) {
  popupElement.textContent = feature ? feature.get("name") : "";
  popup.setPosition(feature ? feature.getGeometry().getCoordinates() : undefined); // undefined hides the popup
}

map.on("click", (event) => {
  showPopup(map.forEachFeatureAtPixel(event.pixel, (feature) => feature));
});
```

How it works:

- `forEachFeatureAtPixel()` returns the clicked feature, or `undefined` for the empty map.
- `setPosition(undefined)` hides the popup.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Marker Icon API](https://www.geoapify.com/map-marker-icon-api/) | Generates PNG map markers and returns their size and anchor in response headers. | [Docs](https://apidocs.geoapify.com/docs/icon/) | One marker image and its `Icon-*` headers. |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides raster and vector map tiles for web maps. | [Docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Raster `positron` tiles. |
| [OpenLayers](https://openlayers.org/) 10.11.0 | JavaScript library for interactive web maps. | [Docs](https://openlayers.org/en/latest/apidoc/) | Draws the markers with `Icon` and the popup with `Overlay`. |

## Related Examples

| Example | Description | Link |
|---------|-------------|------|
| Marker Shadows and Anchors in OpenLayers | Place markers exactly for every shadow type | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-marker-icon-api-shadows-and-anchor-headers) |
| OpenLayers GeoJSON Isochrones | Show and style GeoJSON walking-time areas from the Isoline API | [Open](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/openlayers-geojson-isochrones-isoline-api) |

## Useful Links

- [Geoapify API documentation](https://apidocs.geoapify.com/)
- [How to Add Markers to a Map](https://apidocs.geoapify.com/how-to/maps/add-map-markers/)
- [Geoapify My Projects: get an API key](https://myprojects.geoapify.com/)
- CodePen demo: [https://codepen.io/editor/geoapify/pen/01a255cc-4daf-7dd6-932c-dba0bb923164](https://codepen.io/editor/geoapify/pen/01a255cc-4daf-7dd6-932c-dba0bb923164)

## License

MIT
