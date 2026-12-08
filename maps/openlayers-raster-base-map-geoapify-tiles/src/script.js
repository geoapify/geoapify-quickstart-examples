import Map from "ol/Map.js";
import View from "ol/View.js";
import TileLayer from "ol/layer/Tile.js";
import XYZ from "ol/source/XYZ.js";
import { defaults as defaultControls } from "ol/control/defaults.js";
import { fromLonLat } from "ol/proj.js";

// Demo API key for quickstart only.
// Register for your own free API key at https://myprojects.geoapify.com/.
// Benefits: usage analytics, project-level limits, and reliable access for production use.
// This demo key can be blocked or restricted at any time.
const yourAPIKey = "5402608de7c44a2d95121c407ad2110b";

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
