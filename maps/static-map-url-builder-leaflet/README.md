# Static Map URL Builder: Add Markers, Switch PNG/JPEG, Copy the Link

Build a Geoapify Static Maps API URL in the browser: frame the map on a Leaflet map, click to add numbered markers, choose the map style, image size and PNG or JPEG, then copy the link and preview the image with its real file size.

## Overview

The Static Maps API returns a map image for one URL, ready for an `<img>` tag, an email or a social preview. This example writes that URL for you.

- **Frame:** a dashed frame on the Leaflet map shows the part of the map the image will cover. Move and zoom the map to change it.
- **Markers:** click inside the frame to add a numbered marker; remove one with ×. Markers outside the frame are grayed out in the list.
- **Options:** marker color, map style (the Leaflet map switches to the same style), image size, `scaleFactor=2` for high-density screens, and `jpeg` or `png`.
- **URL:** updated on every change, with its length. Above 2,048 characters, the example tells you to send the markers in a POST request.
- **Preview:** loads the image once and shows its format, pixel size and file size.

The example starts with three sights in the Chicago Loop. The same 600 × 400 map with `scaleFactor=2` (1200 × 800 pixels):

| Format | Content type | File size |
|--------|--------------|-----------|
| `jpeg` | `image/jpeg` | 293 KB |
| `png` | `image/png` | 950 KB |

*Measured with the Preview button on 2026-12-16; 1 KB = 1,000 bytes. Sizes differ between requests and depend on the place, style and zoom.*

## Live Demo

[![Open in CodePen](https://img.shields.io/badge/Open%20in-CodePen-000000?style=for-the-badge&logo=codepen&logoColor=white)](https://codepen.io/editor/geoapify/pen/01a28101-a175-7eae-9636-503076145f54)

## Screenshot

![Static map URL builder: a side panel with three numbered markers, style, size and format options and the generated Static Maps API URL; a Leaflet map of the Chicago Loop with a dashed frame around the image area; and a preview of the generated JPEG image, 1200 × 800 px, 293 KB](https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/static-map-url-builder-leaflet/screenshots/static-map-url-builder-leaflet-screenshot.png)

## Quick Start

Open [`src/index.html`](./src/index.html) in your browser.

No build step is required.

## Geoapify API Key

This example includes a demo Geoapify API key. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the `yourAPIKey` value in [`src/script.js`](./src/script.js).

The generated URL contains the API key, like every Static Maps URL used in an `<img>` tag.

## Project Structure

| File | Purpose |
|------|---------|
| `src/index.html` | Page layout: marker list, options, URL box, Copy and Preview buttons, image frame and preview |
| `src/script.js` | Map and frame, markers, Static Maps URL, copy and preview, Marker Icon API layout headers |
| `src/style.css` | Panel, frame, marker list and preview styles |

## Key Code Samples

### Build the Static Maps URL

The URL takes the style, size, map view, markers and format. Coordinates in `center` and `lonlat` are longitude first.

```js
const params = [
  "style=osm-bright",
  "width=600",
  "height=400",
  "scaleFactor=2", // a 1200 × 800 pixel image
  "center=lonlat:-87.627500,41.878500",
  "zoom=14.00",
  `marker=${markers.map(markerDefinition).join("|")}`, // several markers: separated by "|"
  "format=jpeg", // or png; the default is jpeg
  "apiKey=YOUR_API_KEY"
];

const url = `https://maps.geoapify.com/v1/staticmap?${params.join("&")}`;
```

### Define a Marker

Each marker is a `;`-separated list of `key:value` pairs. The `#` in colors must be URL-encoded as `%23`.

```js
function markerDefinition(marker, index) {
  return [
    `lonlat:${marker.lon},${marker.lat}`,
    "type:circle",
    "color:%23e53935",
    "size:36", // height of the circle in pixels
    `text:${index + 1}`,
    "contentcolor:%23ffffff",
    "contentsize:18",
    "whitecircle:no", // no white circle behind the number
    "strokecolor:%23ffffff",
    "strokewidth:3",
    "shadowtype:drop"
  ].join(";");
}
```

### Match the Image to the Leaflet Map

At the same scale, the Static Maps `zoom` is one level lower than the Leaflet zoom. When the image is larger than the map and the frame is drawn smaller (`frameScale` < 1), the image shows the same area at a higher zoom:

```js
const zoom = map.getZoom() - 1 - Math.log2(frameScale());
```

### Size the Leaflet Markers from the Icon Headers

The same marker on the Leaflet map comes from the Marker Icon API. The image is larger than the 36 px circle because it includes the stroke and the shadow, so one `HEAD` request reads its size and anchor from the response headers:

```js
const iconUrl = "https://api.geoapify.com/v2/icon?type=circle&color=%23e53935&size=36&text=1&contentColor=%23ffffff&noWhiteCircle&strokeColor=%23ffffff&strokeWidth=3&shadowType=drop&apiKey=YOUR_API_KEY";
const res = await fetch(iconUrl, { method: "HEAD" });

const icon = L.icon({
  iconUrl: `${iconUrl}&scaleFactor=2`, // sharp on high-density screens; the size stays in CSS pixels
  iconSize: [Number(res.headers.get("Icon-Width")), Number(res.headers.get("Icon-Height"))],
  iconAnchor: [Number(res.headers.get("Icon-Anchor-X")), Number(res.headers.get("Icon-Anchor-Y"))]
});
```

### Preview the Image and Its File Size

```js
const res = await fetch(url);
const blob = await res.blob();

console.log(blob.type); // "image/jpeg" or "image/png"
console.log(Math.round(blob.size / 1000), "KB");
previewImg.src = URL.createObjectURL(blob);
```

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| [Geoapify Static Maps API](https://www.geoapify.com/static-maps-api/) | Generates map images with markers and geometries from one URL. | [Static Maps docs](https://apidocs.geoapify.com/docs/maps/static/) | The generated URL and the preview |
| [Geoapify Marker Icon API](https://www.geoapify.com/map-marker-icon-api/) | Generates map marker images. | [Marker Icon docs](https://apidocs.geoapify.com/docs/icon/) | Markers on the Leaflet map, sized from the `Icon-*` headers |
| [Geoapify Map Tiles API](https://www.geoapify.com/map-tiles/) | Provides the map styles as tiles. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Leaflet base map in the selected style |
| [Leaflet](https://leafletjs.com/) | Renders the interactive raster-tile map. | [Leaflet docs](https://leafletjs.com/reference.html) | Map, markers, image frame |

## Related Code Samples

| Code Sample | Why It Is Related |
|-------------|-------------------|
| [Marker Shadows and Anchors - Leaflet](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-marker-icon-api-shadows-and-anchor-headers) | More on the `Icon-*` headers and why markers need the right anchor |
| [Understanding Map Zoom Levels](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/understanding-map-zoom-levels-and-the-xyz-tile-system) | How zoom levels and map scale relate |
| [Leaflet First Map](https://github.com/geoapify/geoapify-quickstart-examples/tree/main/maps/leaflet-first-interactive-map-with-geoapify-tiles) | The basic Leaflet map setup with Geoapify tiles |

## Useful Links

- Tutorial on dev.to: [A Map Image from One URL: Build a Static Map Link Builder in JavaScript](https://dev.to/geoapify-maps-api/a-map-image-from-one-url-build-a-static-map-link-builder-in-javascript-4j1f)
- How to add markers to a static map: [apidocs.geoapify.com/how-to/maps/add-static-map-markers/](https://apidocs.geoapify.com/how-to/maps/add-static-map-markers/)
- How to choose PNG or JPEG for a static map: [apidocs.geoapify.com/how-to/maps/choose-static-map-image-format/](https://apidocs.geoapify.com/how-to/maps/choose-static-map-image-format/)
- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify pricing and credits: [https://www.geoapify.com/pricing/](https://www.geoapify.com/pricing/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)

## License

MIT
