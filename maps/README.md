# Geoapify Maps Code Examples

Use these browser-based JavaScript examples to build interactive maps, load Geoapify map tiles, work with markers, understand tile coordinates, and compare map projections.

## Overview

This folder contains focused examples for MapLibre GL JS, Leaflet, OpenLayers, and D3 Geo. Each example can be opened from its `src/index.html` file without a build step.

## API Resources

[![Maps API](https://img.shields.io/badge/-Geoapify%20Maps%20API-2f6fed?style=for-the-badge)](https://www.geoapify.com/maps-api/)
[![Map Tiles docs](https://img.shields.io/badge/-Map%20Tiles%20docs-2e7d32?style=for-the-badge)](https://apidocs.geoapify.com/docs/maps/map-tiles/)
[![API keys](https://img.shields.io/badge/-Get%20an%20API%20key-f57c00?style=for-the-badge)](https://myprojects.geoapify.com/)

## Code Examples

| Screenshot | Example | Description | Source Code |
|------------|---------|-------------|-------------|
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-geoapify-map-tiles-starter/screenshots/maplibre-geoapify-map-tiles-starter-screenshot.png" alt="MapLibre map using Geoapify map tiles" width="220"> | MapLibre Map Tiles Starter | Create a basic MapLibre map with Geoapify tiles. | [Open example](./maplibre-geoapify-map-tiles-starter/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-vector-map-localization/screenshots/maplibre-vector-map-localization-screenshot.png" alt="MapLibre vector map with language and style controls" width="220"> | MapLibre Vector Map Localization | Switch map styles and localize vector labels. | [Open example](./maplibre-vector-map-localization/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-seasonal-map-style-by-date/screenshots/maplibre-seasonal-map-style-by-date-screenshot.png" alt="MapLibre map of Strasbourg in a Christmas style with rose roads, green parks and Christmas markers" width="220"> | Seasonal Map Style by Date | Recolor Geoapify vector tiles and switch markers by date: Christmas, Halloween and other seasons. | [Open example](./maplibre-seasonal-map-style-by-date/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/leaflet-map-with-osm-map-tiles-by-geoapify/screenshots/leaflet-map-with-osm-map-tiles-by-geoapify-screenshot.png" alt="Leaflet map with Geoapify OSM tiles" width="220"> | Leaflet OSM Tiles | Display Geoapify raster tiles with Leaflet. | [Open example](./leaflet-map-with-osm-map-tiles-by-geoapify/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/leaflet-priority-markers-with-geoapify-marker-icon-api/screenshots/leaflet-priority-markers-with-geoapify-marker-icon-api-screenshot.png" alt="Leaflet map with priority marker icons" width="220"> | Leaflet Priority Markers | Show multi-level flag markers. | [Open example](./leaflet-priority-markers-with-geoapify-marker-icon-api/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/leaflet-marker-icon-api-shadows-and-anchor-headers/screenshots/leaflet-marker-icon-api-shadows-and-anchor-headers-screenshot.png" alt="Leaflet map with Geoapify markers placed on their exact coordinates for any shadow type" width="220"> | Marker Shadows and Anchors in Leaflet | Place markers with the Icon-Anchor headers from a HEAD request. | [Open example](./leaflet-marker-icon-api-shadows-and-anchor-headers/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-marker-icon-api-shadows-and-anchor-headers/screenshots/maplibre-marker-icon-api-shadows-and-anchor-headers-screenshot.png" alt="MapLibre GL map with Geoapify markers placed on their exact coordinates for any shadow type" width="220"> | Marker Shadows and Anchors in MapLibre GL | Place markers with the Icon-Anchor headers from a HEAD request. | [Open example](./maplibre-marker-icon-api-shadows-and-anchor-headers/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-marker-icon-api-shadows-and-anchor-headers/screenshots/openlayers-marker-icon-api-shadows-and-anchor-headers-screenshot.png" alt="OpenLayers map with Geoapify markers placed on their exact coordinates for any shadow type" width="220"> | Marker Shadows and Anchors in OpenLayers | Place markers with the Icon-Anchor headers from a HEAD request. | [Open example](./openlayers-marker-icon-api-shadows-and-anchor-headers/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/leaflet-custom-marker-icon-with-popup/screenshots/leaflet-custom-marker-icon-with-popup-screenshot.png" alt="Leaflet map of Munich with three Geoapify pin markers" width="220"> | Custom Marker Icons with Popups in Leaflet | Marker Icon API pins placed with the Icon-* headers, with HTML popups. | [Open example](./leaflet-custom-marker-icon-with-popup/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-custom-html-markers-popups-and-events/screenshots/maplibre-custom-html-markers-popups-and-events-screenshot.png" alt="MapLibre GL map of Zürich with Geoapify pin markers and a popup" width="220"> | Custom HTML Markers with Popups and Events in MapLibre GL | HTML markers with hover and click events, anchored with the Icon-* headers. | [Open example](./maplibre-custom-html-markers-popups-and-events/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-symbol-layer-with-custom-marker-image/screenshots/maplibre-symbol-layer-with-custom-marker-image-screenshot.png" alt="MapLibre GL map of Vienna with coffee-cup pin markers drawn by a symbol layer" width="220"> | Custom Marker Image in a MapLibre GL Symbol Layer | One marker image added with addImage draws every point of a symbol layer. | [Open example](./maplibre-symbol-layer-with-custom-marker-image/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/leaflet-vector-map-tiles-geoapify-maplibre-plugin/screenshots/leaflet-vector-map-tiles-geoapify-maplibre-plugin-screenshot.png" alt="Leaflet map displaying vector tiles through a MapLibre layer" width="220"> | Leaflet Vector Tiles | Add a MapLibre vector layer to Leaflet. | [Open example](./leaflet-vector-map-tiles-geoapify-maplibre-plugin/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/understanding-map-zoom-levels-and-the-xyz-tile-system/screenshots/understanding-map-zoom-levels-and-the-xyz-tile-system-screenshot.png" alt="Interactive XYZ tile grid and zoom-level explanation" width="220"> | Understanding Map Zoom Levels | Explore the XYZ tile grid. | [Open example](./understanding-map-zoom-levels-and-the-xyz-tile-system/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-geoapify-lat-lon-to-pixels-with-map-project/screenshots/maplibre-geoapify-lat-lon-to-pixels-with-map-project-screenshot.png" alt="MapLibre coordinate-to-pixel conversion example" width="220"> | Latitude and Longitude to Pixels | Convert geographic coordinates into screen pixels. | [Open example](./maplibre-geoapify-lat-lon-to-pixels-with-map-project/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-country-geometry-projection-drag/screenshots/maplibre-country-geometry-projection-drag-screenshot.png" alt="MapLibre country boundary projection and drag example" width="220"> | Country Geometry and Projection | Drag and compare projected country boundaries. | [Open example](./maplibre-country-geometry-projection-drag/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/leaflet-first-interactive-map-with-geoapify-tiles/screenshots/leaflet-first-interactive-map-with-geoapify-tiles-screenshot.png" alt="First interactive Leaflet map with Geoapify tiles" width="220"> | Leaflet First Map | Build a basic interactive Leaflet map. | [Open example](./leaflet-first-interactive-map-with-geoapify-tiles/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-first-interactive-map-with-geoapify-tiles/screenshots/openlayers-first-interactive-map-with-geoapify-tiles-screenshot.png" alt="First interactive OpenLayers map with Geoapify tiles" width="220"> | OpenLayers First Map | Build a basic interactive OpenLayers map. | [Open example](./openlayers-first-interactive-map-with-geoapify-tiles/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/openlayers-geoapify-map-projection-switcher/screenshots/openlayers-geoapify-map-projection-switcher-screenshot.png" alt="OpenLayers projection switcher displaying Geoapify raster tiles" width="220"> | OpenLayers Projection Switcher | Reproject Web Mercator raster tiles into global and country-specific CRSs. | [Open example](./openlayers-geoapify-map-projection-switcher/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/d3-geo-projection-switcher/screenshots/d3-geo-projection-switcher-equal-earth-screenshot.png" alt="D3 Geo projection explorer displaying country boundaries in the Equal Earth projection" width="220"> | D3 Geo Projection Explorer | Compare cartographic projections and show Geoapify raster tiles in Mercator. | [Open example](./d3-geo-projection-switcher/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/maplibre-custom-markers-popups-with-geoapify-place-details/screenshots/maplibre-custom-markers-popups-with-geoapify-place-details-screenshot.png" alt="MapLibre custom markers and place-detail popups" width="220"> | Custom Markers and Popups | Display richer place details in MapLibre popups. | [Open example](./maplibre-custom-markers-popups-with-geoapify-place-details/) |
| <img src="https://raw.githubusercontent.com/geoapify/geoapify-quickstart-examples/main/maps/bbox-width-height-calculator-in-web-mercator-maplibre-geoapify/screenshots/bbox-width-height-calculator-in-web-mercator-maplibre-geoapify-screenshot.png" alt="Web Mercator bounding-box width and height calculator" width="220"> | Bounding Box Calculator | Calculate bounding-box dimensions in Web Mercator. | [Open example](./bbox-width-height-calculator-in-web-mercator-maplibre-geoapify/) |

### Mobile apps

Building for iOS and Android? The [MapLibre React Native with Geoapify Map Tiles (Expo)](https://github.com/geoapify/maps-api-code-samples/tree/main/react-native/maplibre-react-native-expo-geoapify-map-tiles) sample in the Geoapify code samples repository shows a Geoapify vector map, a marker and Places API results in a React Native app. It needs a development build, so it lives there rather than in this no-build repository.

## Geoapify API Key

Examples that load Geoapify map tiles include a demo key for quick testing. For your own project, create a free API key at [myprojects.geoapify.com](https://myprojects.geoapify.com/) and replace the key in the relevant `src/script.js` file.

The D3 Geo example requires a key for its Mercator raster tiles; its other projections use Natural Earth vector data without a Geoapify API key.

## APIs and Libraries

| Name | Description | Documentation | Used In This Example |
|------|-------------|---------------|----------------------|
| Geoapify Map Tiles API | Provides raster tiles and MapLibre-compatible vector styles. | [Map Tiles docs](https://apidocs.geoapify.com/docs/maps/map-tiles/) | Basemap examples and the OpenLayers and D3 projection switchers |
| Geoapify Marker Icon API | Generates configurable map marker images. | [Marker Icon docs](https://apidocs.geoapify.com/docs/icon/) | Leaflet Priority Markers, Marker Shadows and Anchors (Leaflet, MapLibre GL, OpenLayers) |
| Geoapify Place Details API | Returns details for a selected place. | [Place Details docs](https://apidocs.geoapify.com/docs/place-details/) | Custom Markers and Popups |
| MapLibre GL JS | Renders interactive WebGL vector maps. | [MapLibre GL JS docs](https://maplibre.org/maplibre-gl-js/docs/) | MapLibre examples and Leaflet vector tiles |
| Leaflet | Renders interactive maps and vector overlays. | [Leaflet docs](https://leafletjs.com/reference.html) | Leaflet examples |
| OpenLayers | Renders maps and can reproject raster sources in the browser. | [OpenLayers docs](https://openlayers.org/en/latest/apidoc/) | OpenLayers examples |
| Proj4js | Transforms coordinates between coordinate reference systems. | [Proj4js](https://proj4js.org/) | OpenLayers Projection Switcher |
| D3 Geo | Projects GeoJSON into SVG paths. | [D3 Geo docs](https://d3js.org/d3-geo) | D3 Geo Projection Explorer |

## Useful Links

- Geoapify API documentation: [https://apidocs.geoapify.com/](https://apidocs.geoapify.com/)
- Geoapify projects and API keys: [https://myprojects.geoapify.com/](https://myprojects.geoapify.com/)
- Geoapify CodePen examples: [https://codepen.io/geoapify](https://codepen.io/geoapify)
